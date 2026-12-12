import nameBaseVertSrc from './shaders/nameBase.vert.glsl?raw';
import nameBaseFragSrc from './shaders/nameBase.frag.glsl?raw';
import particlesVertSrc from './shaders/particles.vert.glsl?raw';
import particlesFragSrc from './shaders/particles.frag.glsl?raw';
import { FRAME_INPUT } from '../motion/atmosphereStore.ts';
import { clampDpr, expDecay } from './opticalMath.ts';
import { extractParticlesFromAlphaGrid } from './particleSampling.ts';

interface BaseProgram {
  readonly program: WebGLProgram;
  readonly uBaseTex: WebGLUniformLocation | null;
  readonly uResolution: WebGLUniformLocation | null;
  readonly uTime: WebGLUniformLocation | null;
  readonly uOverdrive: WebGLUniformLocation | null;
  readonly uLensRadius: WebGLUniformLocation | null;
  readonly uLightPos: WebGLUniformLocation | null;
  readonly uTrail: WebGLUniformLocation | null;
}

interface ParticleProgram {
  readonly program: WebGLProgram;
  readonly uResolution: WebGLUniformLocation | null;
  readonly uDpr: WebGLUniformLocation | null;
  readonly uTime: WebGLUniformLocation | null;
  readonly uOverdrive: WebGLUniformLocation | null;
}

const FLOATS_PER_VERTEX = 6; // x, y, size, alpha, energy, shade
const TRAIL_SLOTS = 16;

function compileShader(
  gl: WebGL2RenderingContext,
  type: GLenum,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (shader === null) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    if (import.meta.env.DEV && info !== null && info.length > 0) {
      console.error('[Particle Shader Error]', info);
    }
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string,
): WebGLProgram | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (vert === null || frag === null) {
    if (vert !== null) gl.deleteShader(vert);
    if (frag !== null) gl.deleteShader(frag);
    return null;
  }

  const program = gl.createProgram();
  gl.attachShader(program, vert);
  gl.attachShader(program, frag);
  gl.linkProgram(program);
  gl.deleteShader(vert);
  gl.deleteShader(frag);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

/**
 * Motor WebGL2 de logotipo óptico monumental en Antonio Variable (portada clara):
 * - En reposo: quad 2x HiDPI en tinta carbón con brillo metálico direccional al mover el cursor.
 * - Al interactuar: lente de refracción líquida + dispersión prismática + fina bruma de micro-partículas.
 */
export class ParticleNameEngine {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;

  private baseProg: BaseProgram | null = null;
  private quadVao: WebGLVertexArrayObject | null = null;
  private quadVbo: WebGLBuffer | null = null;
  private baseTex: WebGLTexture | null = null;

  private partProg: ParticleProgram | null = null;
  private partVao: WebGLVertexArrayObject | null = null;
  private partVbo: WebGLBuffer | null = null;

  private contextLost = false;
  private cssWidth = 1;
  private cssHeight = 1;
  private dpr = 1;
  private maxParticles: number;

  private count = 0;
  private ox: Float32Array = new Float32Array(0);
  private oy: Float32Array = new Float32Array(0);
  private x: Float32Array = new Float32Array(0);
  private y: Float32Array = new Float32Array(0);
  private vx: Float32Array = new Float32Array(0);
  private vy: Float32Array = new Float32Array(0);
  private size: Float32Array = new Float32Array(0);
  private baseAlpha: Float32Array = new Float32Array(0);
  private shade: Float32Array = new Float32Array(0);
  private springK: Float32Array = new Float32Array(0);
  private damping: Float32Array = new Float32Array(0);
  private energy: Float32Array = new Float32Array(0);
  private vertexData = new Float32Array(0);

  // Anillo fijo de 16 puntos para disolución orgánica bajo el puntero (sin allocations)
  private readonly trailData = new Float32Array(TRAIL_SLOTS * 3);
  private trailCursor = 0;
  private lastTrailX = -9999;
  private lastTrailY = -9999;

  private pointerX = -9999;
  private pointerY = -9999;
  private prevPointerX = -9999;
  private prevPointerY = -9999;
  private pointerSpeedX = 0;
  private pointerSpeedY = 0;
  private pointerActive = false;

  private lastPulseVal = 0;
  private curOverdrive = 0;
  private curLightX = 0.35;
  private curLightY = 0.35;
  private hasDisplaced = false;
  private staticDirty = true;

  private readonly onContextLostBound: (e: Event) => void;
  private readonly onContextRestoredBound: () => void;

  constructor(canvas: HTMLCanvasElement, maxParticles: number) {
    this.canvas = canvas;
    this.maxParticles = maxParticles;

    this.onContextLostBound = (event: Event) => {
      event.preventDefault();
      this.contextLost = true;
    };
    this.onContextRestoredBound = () => {
      this.contextLost = false;
      this.initGlResources();
      this.uploadBufferLayout();
      this.staticDirty = true;
    };

    this.canvas.addEventListener('webglcontextlost', this.onContextLostBound);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound);
  }

  public init(): boolean {
    const gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: true,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (gl === null) return false;
    this.gl = gl;
    if (!this.initGlResources()) {
      this.disposeGlOnly();
      return false;
    }
    return true;
  }

  private initGlResources(): boolean {
    const gl = this.gl;
    if (gl === null) return false;
    this.disposeGlOnly();

    const baseProgram = linkProgram(gl, nameBaseVertSrc, nameBaseFragSrc);
    const partProgram = linkProgram(gl, particlesVertSrc, particlesFragSrc);
    if (baseProgram === null || partProgram === null) {
      if (baseProgram !== null) gl.deleteProgram(baseProgram);
      if (partProgram !== null) gl.deleteProgram(partProgram);
      return false;
    }

    // 1. Quad vectorial nítido
    const quadVao = gl.createVertexArray();
    const quadVbo = gl.createBuffer();
    const quadVerts = new Float32Array([-1, -1, 1, -1, -1, 1, 1, -1, 1, 1, -1, 1]);
    gl.bindVertexArray(quadVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadVbo);
    gl.bufferData(gl.ARRAY_BUFFER, quadVerts, gl.STATIC_DRAW);
    const qPosLoc = gl.getAttribLocation(baseProgram, 'aPos');
    if (qPosLoc >= 0) {
      gl.enableVertexAttribArray(qPosLoc);
      gl.vertexAttribPointer(qPosLoc, 2, gl.FLOAT, false, 0, 0);
    }

    const baseTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, baseTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    // 2. Búfer de micro-partículas gl.POINTS
    const partVao = gl.createVertexArray();
    const partVbo = gl.createBuffer();
    gl.bindVertexArray(partVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, partVbo);

    const stride = FLOATS_PER_VERTEX * Float32Array.BYTES_PER_ELEMENT;
    const posLoc = gl.getAttribLocation(partProgram, 'aPos');
    const sizeLoc = gl.getAttribLocation(partProgram, 'aSize');
    const alphaLoc = gl.getAttribLocation(partProgram, 'aAlpha');
    const energyLoc = gl.getAttribLocation(partProgram, 'aEnergy');
    const shadeLoc = gl.getAttribLocation(partProgram, 'aShade');

    if (posLoc >= 0) {
      gl.enableVertexAttribArray(posLoc);
      gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, stride, 0);
    }
    if (sizeLoc >= 0) {
      gl.enableVertexAttribArray(sizeLoc);
      gl.vertexAttribPointer(sizeLoc, 1, gl.FLOAT, false, stride, 2 * 4);
    }
    if (alphaLoc >= 0) {
      gl.enableVertexAttribArray(alphaLoc);
      gl.vertexAttribPointer(alphaLoc, 1, gl.FLOAT, false, stride, 3 * 4);
    }
    if (energyLoc >= 0) {
      gl.enableVertexAttribArray(energyLoc);
      gl.vertexAttribPointer(energyLoc, 1, gl.FLOAT, false, stride, 4 * 4);
    }
    if (shadeLoc >= 0) {
      gl.enableVertexAttribArray(shadeLoc);
      gl.vertexAttribPointer(shadeLoc, 1, gl.FLOAT, false, stride, 5 * 4);
    }

    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);

    this.baseProg = {
      program: baseProgram,
      uBaseTex: gl.getUniformLocation(baseProgram, 'uBaseTex'),
      uResolution: gl.getUniformLocation(baseProgram, 'uResolution'),
      uTime: gl.getUniformLocation(baseProgram, 'uTime'),
      uOverdrive: gl.getUniformLocation(baseProgram, 'uOverdrive'),
      uLensRadius: gl.getUniformLocation(baseProgram, 'uLensRadius'),
      uLightPos: gl.getUniformLocation(baseProgram, 'uLightPos'),
      uTrail: gl.getUniformLocation(baseProgram, 'uTrail'),
    };
    this.quadVao = quadVao;
    this.quadVbo = quadVbo;
    this.baseTex = baseTex;

    this.partProg = {
      program: partProgram,
      uResolution: gl.getUniformLocation(partProgram, 'uResolution'),
      uDpr: gl.getUniformLocation(partProgram, 'uDpr'),
      uTime: gl.getUniformLocation(partProgram, 'uTime'),
      uOverdrive: gl.getUniformLocation(partProgram, 'uOverdrive'),
    };
    this.partVao = partVao;
    this.partVbo = partVbo;

    return true;
  }

  public setMaxParticles(maxParticles: number): void {
    this.maxParticles = maxParticles;
  }

  public resize(cssWidth: number, cssHeight: number, rawDpr: number): void {
    this.cssWidth = Math.max(1, Math.round(cssWidth));
    this.cssHeight = Math.max(1, Math.round(cssHeight));
    this.dpr = clampDpr(rawDpr, 2.0);

    const pxW = Math.max(1, Math.round(this.cssWidth * this.dpr));
    const pxH = Math.max(1, Math.round(this.cssHeight * this.dpr));
    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }
    this.staticDirty = true;
  }

  private drawTypographyToContext(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    scale: number,
    firstName: string,
    lastName: string,
  ): void {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'alphabetic';

    const upperFirst = firstName.toUpperCase();
    const upperLast = lastName.toUpperCase();
    const padX = Math.min(Math.max(w * 0.012, 6), 18);
    const padY = Math.min(Math.max(h * 0.08, 12), 26);
    const maxTextWidth = Math.max(w - padX * 2, 120);

    // Antonio Variable: display alto y monumental sin achatamiento
    if (w >= 640) {
      let fontSize = Math.min(Math.max(h * 0.86, 72), 260);
      ctx.font = `700 ${String(fontSize)}px 'Antonio', 'Cabinet Grotesk', sans-serif`;
      const wFirst = ctx.measureText(upperFirst).width;
      ctx.font = `400 ${String(fontSize)}px 'Antonio', 'Cabinet Grotesk', sans-serif`;
      const wLast = ctx.measureText(upperLast).width;
      const wordGap = fontSize * 0.24;
      const totalWidth = wFirst + wordGap + wLast;

      if (totalWidth > maxTextWidth) {
        fontSize *= maxTextWidth / Math.max(totalWidth, 1);
      }

      const maxVertical = (h - padY * 2) * 1.06;
      if (fontSize > maxVertical) {
        fontSize = maxVertical;
      }

      const px = Math.round(fontSize);
      const gap = Math.round(px * 0.24);
      ctx.font = `700 ${String(px)}px 'Antonio', 'Cabinet Grotesk', sans-serif`;
      const finalFirstW = ctx.measureText(upperFirst).width;
      const baselineY = Math.round(h * 0.5 + px * 0.37);

      ctx.textAlign = 'left';
      ctx.fillText(upperFirst, padX, baselineY);

      ctx.font = `400 ${String(px)}px 'Antonio', 'Cabinet Grotesk', sans-serif`;
      ctx.fillText(upperLast, padX + finalFirstW + gap, baselineY);
    } else {
      // En móvil apila dos bloques altos de impacto para nunca encoger las letras
      let fontSize = Math.min(Math.max(w * 0.28, 56), 124);
      ctx.font = `700 ${String(fontSize)}px 'Antonio', 'Cabinet Grotesk', sans-serif`;
      const measuredFirst = ctx.measureText(upperFirst).width;
      if (measuredFirst > maxTextWidth * 0.96) {
        fontSize *= (maxTextWidth * 0.96) / Math.max(measuredFirst, 1);
      }

      const maxVertical = (h - padY * 2) * 0.52;
      if (fontSize > maxVertical) {
        fontSize = maxVertical;
      }

      const px = Math.round(fontSize);
      const lineGap = Math.round(px * 0.98);
      const totalSpan = px * 0.78 + lineGap;
      const firstY = Math.round((h - totalSpan) * 0.5 + px * 0.78);
      const secondY = Math.round(firstY + lineGap);

      ctx.textAlign = 'left';
      ctx.font = `700 ${String(px)}px 'Antonio', 'Cabinet Grotesk', sans-serif`;
      ctx.fillText(upperFirst, padX, firstY);

      ctx.font = `400 ${String(px)}px 'Antonio', 'Cabinet Grotesk', sans-serif`;
      ctx.fillText(upperLast, padX, secondY);
    }
  }

  public rebuildFromTypography(firstName: string, lastName: string): void {
    const w = this.cssWidth;
    const h = this.cssHeight;
    if (w < 8 || h < 8) return;

    // 1. Textura vectorial nítida en resolución HiDPI 2x
    const texScale = Math.max(2, this.dpr);
    const hiCanvas = document.createElement('canvas');
    hiCanvas.width = Math.max(2, Math.round(w * texScale));
    hiCanvas.height = Math.max(2, Math.round(h * texScale));
    const hiCtx = hiCanvas.getContext('2d');
    if (hiCtx !== null && this.gl !== null && this.baseTex !== null) {
      this.drawTypographyToContext(hiCtx, w, h, texScale, firstName, lastName);
      this.gl.bindTexture(this.gl.TEXTURE_2D, this.baseTex);
      this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
      this.gl.texImage2D(
        this.gl.TEXTURE_2D,
        0,
        this.gl.RGBA,
        this.gl.RGBA,
        this.gl.UNSIGNED_BYTE,
        hiCanvas,
      );
      this.gl.pixelStorei(this.gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      this.gl.bindTexture(this.gl.TEXTURE_2D, null);
    }

    // 2. Semillas finas de micro-partículas en coordenadas CSS
    const sampleCanvas = document.createElement('canvas');
    sampleCanvas.width = w;
    sampleCanvas.height = h;
    const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (sampleCtx === null) return;

    this.drawTypographyToContext(sampleCtx, w, h, 1, firstName, lastName);
    const imgData = sampleCtx.getImageData(0, 0, w, h).data;
    const pixelCount = w * h;
    const alphaGrid = new Uint8ClampedArray(pixelCount);
    for (let i = 0; i < pixelCount; i += 1) {
      alphaGrid[i] = imgData[i * 4 + 3] ?? 0;
    }

    const budget = w < 640 ? Math.min(this.maxParticles, 8000) : this.maxParticles;
    const sampled = extractParticlesFromAlphaGrid(alphaGrid, w, h, 2, budget);

    const n = sampled.count;
    this.count = n;
    this.ox = sampled.ox;
    this.oy = sampled.oy;
    this.size = sampled.size;
    this.baseAlpha = sampled.baseAlpha;
    this.shade = sampled.shade;

    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.springK = new Float32Array(n);
    this.damping = new Float32Array(n);
    this.energy = new Float32Array(n);
    this.vertexData = new Float32Array(n * FLOATS_PER_VERTEX);

    for (let i = 0; i < n; i += 1) {
      const targetX = this.ox[i] ?? 0;
      const targetY = this.oy[i] ?? 0;
      const r1 = Math.sin(i * 19.31 + targetX * 0.17) * 0.5 + 0.5;
      const r2 = Math.cos(i * 23.71 + targetY * 0.13) * 0.5 + 0.5;

      this.springK[i] = 0.11 + r1 * 0.055;
      this.damping[i] = 0.76 + r2 * 0.05;
      this.x[i] = targetX;
      this.y[i] = targetY;
      this.energy[i] = 0;
    }

    this.hasDisplaced = false;
    this.staticDirty = true;
    this.uploadBufferLayout();
  }

  private uploadBufferLayout(): void {
    const gl = this.gl;
    if (gl === null || this.partVbo === null) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.partVbo);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      Math.max(1, this.count * FLOATS_PER_VERTEX) * Float32Array.BYTES_PER_ELEMENT,
      gl.DYNAMIC_DRAW,
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  public setPointer(localX: number, localY: number, active: boolean): void {
    if (!active) {
      this.pointerActive = false;
      this.pointerSpeedX = 0;
      this.pointerSpeedY = 0;
      this.lastTrailX = -9999;
      this.lastTrailY = -9999;
      return;
    }

    if (!this.pointerActive) {
      this.prevPointerX = localX;
      this.prevPointerY = localY;
    } else {
      this.pointerSpeedX = localX - this.prevPointerX;
      this.pointerSpeedY = localY - this.prevPointerY;
      this.prevPointerX = localX;
      this.prevPointerY = localY;
    }

    this.pointerX = localX;
    this.pointerY = localY;
    this.pointerActive = true;

    const movedSinceTrail = Math.hypot(localX - this.lastTrailX, localY - this.lastTrailY);
    if (movedSinceTrail >= 10) {
      const slot = this.trailCursor * 3;
      this.trailData[slot] = localX;
      this.trailData[slot + 1] = localY;
      this.trailData[slot + 2] = 1.0;
      this.trailCursor = (this.trailCursor + 1) % TRAIL_SLOTS;
      this.lastTrailX = localX;
      this.lastTrailY = localY;
    } else {
      const prevSlot = ((this.trailCursor - 1 + TRAIL_SLOTS) % TRAIL_SLOTS) * 3;
      this.trailData[prevSlot] = localX;
      this.trailData[prevSlot + 1] = localY;
      this.trailData[prevSlot + 2] = 1.0;
    }

    this.staticDirty = true;
  }

  public render(elapsedSec: number, dtSec: number): void {
    const gl = this.gl;
    if (
      gl === null ||
      this.contextLost ||
      this.baseProg === null ||
      this.quadVao === null ||
      this.baseTex === null ||
      this.partProg === null ||
      this.partVao === null ||
      this.partVbo === null
    ) {
      return;
    }

    const safeDt = Math.min(Math.max(dtSec, 0.001), 0.05);
    const prevOverdrive = this.curOverdrive;
    this.curOverdrive = expDecay(this.curOverdrive, FRAME_INPUT.easterOverdrive, 4.0, safeDt);
    const overdriveAnimating =
      Math.abs(this.curOverdrive - prevOverdrive) > 0.0005 || this.curOverdrive > 0.01;

    // Barrido de luz especular reactivo al puntero global (cero CPU de partículas)
    const targetLightX = this.pointerActive
      ? Math.min(Math.max(this.pointerX / Math.max(this.cssWidth, 1), 0), 1)
      : Math.min(Math.max(FRAME_INPUT.pointerX * 0.5 + 0.5, 0.1), 0.9);
    const targetLightY = this.pointerActive
      ? Math.min(Math.max(this.pointerY / Math.max(this.cssHeight, 1), 0), 1)
      : Math.min(Math.max(0.5 - FRAME_INPUT.pointerY * 0.5, 0.1), 0.9);
    const prevLightX = this.curLightX;
    const prevLightY = this.curLightY;
    this.curLightX = expDecay(this.curLightX, targetLightX, 5.5, safeDt);
    this.curLightY = expDecay(this.curLightY, targetLightY, 5.5, safeDt);
    const lightAnimating =
      Math.hypot(this.curLightX - prevLightX, this.curLightY - prevLightY) > 0.0004;

    const pulseTrigger = FRAME_INPUT.easterPulse > this.lastPulseVal + 0.25;
    this.lastPulseVal = FRAME_INPUT.easterPulse;
    if (pulseTrigger) {
      this.hasDisplaced = true;
      this.staticDirty = true;
    }

    // Decaimiento ágil de la estela líquida (~600ms de retorno limpio al reposo)
    const trailDecay = Math.exp(-safeDt * 5.2);
    let anyTrailActive = false;
    for (let i = 0; i < TRAIL_SLOTS; i += 1) {
      const idx = i * 3 + 2;
      const val = (this.trailData[idx] ?? 0) * trailDecay;
      this.trailData[idx] = val > 0.004 ? val : 0;
      if (val > 0.004) anyTrailActive = true;
    }

    const shouldSimulate =
      this.count > 0 && (this.pointerActive || anyTrailActive || this.hasDisplaced || pulseTrigger);

    // En reposo absoluto sin cambios, evita redibujar y subir vértices innecesariamente
    if (!shouldSimulate && !this.staticDirty && !overdriveAnimating && !lightAnimating) {
      return;
    }

    const lensRadius = this.cssWidth < 640 ? 74 : 112;
    const radius = this.cssWidth < 640 ? 72 : 106;
    const radiusSq = radius * radius;
    const invRadius = 1 / radius;
    const frameScale = safeDt * 60.0;
    const speedMag = Math.min(Math.hypot(this.pointerSpeedX, this.pointerSpeedY), 44);
    const pushBase = 6.2 + speedMag * 0.24;
    const pointerMotionX = Math.max(Math.min(this.pointerSpeedX * 0.16, 4.5), -4.5);
    const pointerMotionY = Math.max(Math.min(this.pointerSpeedY * 0.16, 4.5), -4.5);

    this.pointerSpeedX *= Math.exp(-safeDt * 9.0);
    this.pointerSpeedY *= Math.exp(-safeDt * 9.0);

    let maxDispSq = 0;

    if (shouldSimulate) {
      const n = this.count;
      const ox = this.ox;
      const oy = this.oy;
      const px = this.x;
      const py = this.y;
      const pvx = this.vx;
      const pvy = this.vy;
      const size = this.size;
      const baseAlpha = this.baseAlpha;
      const shade = this.shade;
      const springK = this.springK;
      const damping = this.damping;
      const energy = this.energy;
      const vtx = this.vertexData;
      const cx = this.cssWidth * 0.5;
      const cy = this.cssHeight * 0.5;

      for (let i = 0; i < n; i += 1) {
        const restX = ox[i] ?? 0;
        const restY = oy[i] ?? 0;
        let curX = px[i] ?? restX;
        let curY = py[i] ?? restY;
        let velX = pvx[i] ?? 0;
        let velY = pvy[i] ?? 0;
        let eVal = energy[i] ?? 0;

        if (pulseTrigger) {
          const pdx = curX - cx;
          const pdy = curY - cy;
          const pLen = Math.max(Math.hypot(pdx, pdy), 1);
          velX += (pdx / pLen) * 14.0;
          velY += (pdy / pLen) * 14.0;
          eVal = Math.max(eVal, 0.9);
        }

        if (this.pointerActive) {
          const dx = curX - this.pointerX;
          const dy = curY - this.pointerY;
          const distSq = dx * dx + dy * dy;

          if (distSq < radiusSq) {
            const dist = Math.max(Math.sqrt(distSq), 0.5);
            const falloff = Math.pow(1 - dist * invRadius, 1.55);
            const nx = dx / dist;
            const ny = dy / dist;
            const swirlX = -ny * 0.42;
            const swirlY = nx * 0.42;

            const impulse = pushBase * falloff * frameScale;
            velX += (nx + swirlX) * impulse + pointerMotionX * falloff;
            velY += (ny + swirlY) * impulse + pointerMotionY * falloff;
            eVal = Math.max(eVal, falloff * 1.1);
          }
        }

        const k = (springK[i] ?? 0.072) * frameScale;
        const damp = Math.pow(damping[i] ?? 0.85, frameScale);
        velX = (velX + (restX - curX) * k) * damp;
        velY = (velY + (restY - curY) * k) * damp;

        curX += velX * frameScale;
        curY += velY * frameScale;

        const dRx = curX - restX;
        const dRy = curY - restY;
        const dispSq = dRx * dRx + dRy * dRy;
        if (dispSq > maxDispSq) maxDispSq = dispSq;

        const disp = Math.sqrt(dispSq);
        const speedSq = velX * velX + velY * velY;
        if (speedSq > maxDispSq) maxDispSq = speedSq;

        // Bruma sutil de micro-destellos solo cuando la partícula se separa del contorno
        const scatterAlpha = Math.min(Math.max((disp - 1.2) / 3.4, 0), 0.72);
        eVal = Math.max(Math.min(disp * 0.024, 1.0), eVal * Math.exp(-safeDt * 3.5));

        px[i] = curX;
        py[i] = curY;
        pvx[i] = velX;
        pvy[i] = velY;
        energy[i] = eVal;

        const base = i * FLOATS_PER_VERTEX;
        vtx[base] = curX;
        vtx[base + 1] = curY;
        vtx[base + 2] = size[i] ?? 1.6;
        vtx[base + 3] = (baseAlpha[i] ?? 1) * scatterAlpha;
        vtx[base + 4] = eVal;
        vtx[base + 5] = shade[i] ?? 0.9;
      }

      this.hasDisplaced = maxDispSq > 0.16;
    }

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    // 1. Dibuja el logotipo vectorial HiDPI 2x con lente líquida y dispersión prismática
    gl.useProgram(this.baseProg.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.baseTex);
    gl.uniform1i(this.baseProg.uBaseTex, 0);
    gl.uniform2f(this.baseProg.uResolution, this.cssWidth, this.cssHeight);
    gl.uniform1f(this.baseProg.uTime, elapsedSec);
    gl.uniform1f(this.baseProg.uOverdrive, this.curOverdrive);
    gl.uniform1f(this.baseProg.uLensRadius, lensRadius);
    gl.uniform2f(this.baseProg.uLightPos, this.curLightX, this.curLightY);
    gl.uniform3fv(this.baseProg.uTrail, this.trailData);
    gl.bindVertexArray(this.quadVao);
    gl.drawArrays(gl.TRIANGLES, 0, 6);

    // 2. Dibuja micro-partículas dispersadas activamente
    if (shouldSimulate && this.hasDisplaced) {
      gl.useProgram(this.partProg.program);
      gl.uniform2f(this.partProg.uResolution, this.cssWidth, this.cssHeight);
      gl.uniform1f(this.partProg.uDpr, this.dpr);
      gl.uniform1f(this.partProg.uTime, elapsedSec);
      gl.uniform1f(this.partProg.uOverdrive, this.curOverdrive);
      gl.bindVertexArray(this.partVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.partVbo);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.vertexData);
      gl.drawArrays(gl.POINTS, 0, this.count);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
    }

    gl.bindVertexArray(null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    this.staticDirty = anyTrailActive || this.hasDisplaced;
  }

  private disposeGlOnly(): void {
    const gl = this.gl;
    if (gl === null) return;
    if (this.baseProg !== null) {
      gl.deleteProgram(this.baseProg.program);
      this.baseProg = null;
    }
    if (this.quadVbo !== null) {
      gl.deleteBuffer(this.quadVbo);
      this.quadVbo = null;
    }
    if (this.quadVao !== null) {
      gl.deleteVertexArray(this.quadVao);
      this.quadVao = null;
    }
    if (this.baseTex !== null) {
      gl.deleteTexture(this.baseTex);
      this.baseTex = null;
    }
    if (this.partProg !== null) {
      gl.deleteProgram(this.partProg.program);
      this.partProg = null;
    }
    if (this.partVbo !== null) {
      gl.deleteBuffer(this.partVbo);
      this.partVbo = null;
    }
    if (this.partVao !== null) {
      gl.deleteVertexArray(this.partVao);
      this.partVao = null;
    }
  }

  public dispose(): void {
    this.canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    this.disposeGlOnly();
    this.gl = null;
  }
}
