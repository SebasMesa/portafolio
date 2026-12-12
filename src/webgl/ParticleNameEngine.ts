import particlesVertSrc from './shaders/particles.vert.glsl?raw';
import particlesFragSrc from './shaders/particles.frag.glsl?raw';
import { FRAME_INPUT } from '../motion/atmosphereStore.ts';
import { clampDpr, expDecay } from './opticalMath.ts';
import { extractParticlesFromAlphaGrid } from './particleSampling.ts';

interface ParticleProgram {
  readonly program: WebGLProgram;
  readonly uResolution: WebGLUniformLocation | null;
  readonly uDpr: WebGLUniformLocation | null;
  readonly uTime: WebGLUniformLocation | null;
  readonly uOverdrive: WebGLUniformLocation | null;
}

const FLOATS_PER_VERTEX = 6; // x, y, size, alpha, energy, shade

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

function createParticleProgram(gl: WebGL2RenderingContext): ParticleProgram | null {
  const vert = compileShader(gl, gl.VERTEX_SHADER, particlesVertSrc);
  const frag = compileShader(gl, gl.FRAGMENT_SHADER, particlesFragSrc);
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

  return {
    program,
    uResolution: gl.getUniformLocation(program, 'uResolution'),
    uDpr: gl.getUniformLocation(program, 'uDpr'),
    uTime: gl.getUniformLocation(program, 'uTime'),
    uOverdrive: gl.getUniformLocation(program, 'uOverdrive'),
  };
}

/**
 * Motor WebGL2 de tipografía por partículas densas:
 * rasteriza Syne en lienzo 2D oculto, muestrea bordes con disolución orgánica sutil
 * y simula repulsión + retorno elástico amortiguado a cero allocations por frame.
 */
export class ParticleNameEngine {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private prog: ParticleProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private vbo: WebGLBuffer | null = null;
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
  private driftAmp: Float32Array = new Float32Array(0);
  private driftPhase: Float32Array = new Float32Array(0);
  private springK: Float32Array = new Float32Array(0);
  private damping: Float32Array = new Float32Array(0);
  private energy: Float32Array = new Float32Array(0);
  private vertexData = new Float32Array(0);

  private pointerX = -9999;
  private pointerY = -9999;
  private prevPointerX = -9999;
  private prevPointerY = -9999;
  private pointerSpeedX = 0;
  private pointerSpeedY = 0;
  private pointerActive = false;

  private lastPulseVal = 0;
  private curOverdrive = 0;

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
    };

    this.canvas.addEventListener('webglcontextlost', this.onContextLostBound);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound);
  }

  public init(): boolean {
    const gl = this.canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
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

    const prog = createParticleProgram(gl);
    if (prog === null) return false;

    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();

    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);

    const stride = FLOATS_PER_VERTEX * Float32Array.BYTES_PER_ELEMENT;
    const posLoc = gl.getAttribLocation(prog.program, 'aPos');
    const sizeLoc = gl.getAttribLocation(prog.program, 'aSize');
    const alphaLoc = gl.getAttribLocation(prog.program, 'aAlpha');
    const energyLoc = gl.getAttribLocation(prog.program, 'aEnergy');
    const shadeLoc = gl.getAttribLocation(prog.program, 'aShade');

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

    this.prog = prog;
    this.vao = vao;
    this.vbo = vbo;
    return true;
  }

  public setMaxParticles(maxParticles: number): void {
    this.maxParticles = maxParticles;
  }

  public resize(cssWidth: number, cssHeight: number, rawDpr: number): void {
    this.cssWidth = Math.max(1, Math.round(cssWidth));
    this.cssHeight = Math.max(1, Math.round(cssHeight));
    this.dpr = clampDpr(rawDpr, 1.75);

    const pxW = Math.max(1, Math.round(this.cssWidth * this.dpr));
    const pxH = Math.max(1, Math.round(this.cssHeight * this.dpr));
    if (this.canvas.width !== pxW || this.canvas.height !== pxH) {
      this.canvas.width = pxW;
      this.canvas.height = pxH;
    }
  }

  public rebuildFromTypography(
    firstName: string,
    lastName: string,
    skipIntro: boolean,
  ): void {
    const w = this.cssWidth;
    const h = this.cssHeight;
    if (w < 8 || h < 8) return;

    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const ctx = offscreen.getContext('2d', { willReadFrequently: true });
    if (ctx === null) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'alphabetic';

    // Margen interno para que partículas repelidas vuelen sin tocar bordes del canvas
    const padX = Math.min(Math.max(w * 0.04, 18), 52);
    const padY = Math.min(Math.max(h * 0.14, 24), 56);
    const maxTextWidth = Math.max(w - padX * 2, 120);

    // Ajuste tipográfico calibrado en Syne 800 / 600 para ancho disponible
    let fontSize = Math.min(Math.max(w * 0.128, 48), 168);
    ctx.font = `800 ${String(fontSize)}px 'Syne', 'Cabinet Grotesk', sans-serif`;
    const firstWidth = ctx.measureText(firstName).width;
    if (firstWidth > maxTextWidth * 0.92) {
      fontSize *= (maxTextWidth * 0.92) / Math.max(firstWidth, 1);
    }
    const maxVertical = (h - padY * 2) * 0.48;
    if (fontSize > maxVertical) {
      fontSize = maxVertical;
    }

    const firstFont = `800 ${String(Math.round(fontSize))}px 'Syne', 'Cabinet Grotesk', sans-serif`;
    const secondFontSize = Math.round(fontSize * 0.92);
    const secondFont = `600 ${String(secondFontSize)}px 'Syne', 'Cabinet Grotesk', sans-serif`;

    const firstY = Math.round(padY + fontSize * 0.88);
    const lineGap = Math.max(fontSize * 0.98, 42);
    const secondY = Math.round(Math.min(h - padY * 0.45, firstY + lineGap));

    ctx.font = firstFont;
    ctx.textAlign = 'left';
    ctx.fillText(firstName, padX, firstY);

    ctx.font = secondFont;
    ctx.textAlign = 'right';
    ctx.fillText(lastName, w - padX, secondY);

    const imgData = ctx.getImageData(0, 0, w, h).data;
    const pixelCount = w * h;
    const alphaGrid = new Uint8ClampedArray(pixelCount);
    for (let i = 0; i < pixelCount; i += 1) {
      alphaGrid[i] = imgData[i * 4 + 3] ?? 0;
    }

    const baseStep = w < 640 ? 1 : 2;
    const budget = w < 640 ? Math.min(this.maxParticles, 8500) : this.maxParticles;
    const sampled = extractParticlesFromAlphaGrid(
      alphaGrid,
      w,
      h,
      baseStep,
      budget,
    );

    const n = sampled.count;
    this.count = n;
    this.ox = sampled.ox;
    this.oy = sampled.oy;
    this.size = sampled.size;
    this.baseAlpha = sampled.baseAlpha;
    this.shade = sampled.shade;
    this.driftAmp = sampled.driftAmp;
    this.driftPhase = sampled.driftPhase;

    this.x = new Float32Array(n);
    this.y = new Float32Array(n);
    this.vx = new Float32Array(n);
    this.vy = new Float32Array(n);
    this.springK = new Float32Array(n);
    this.damping = new Float32Array(n);
    this.energy = new Float32Array(n);
    this.vertexData = new Float32Array(n * FLOATS_PER_VERTEX);

    const cx = w * 0.5;
    const cy = h * 0.5;

    for (let i = 0; i < n; i += 1) {
      const targetX = this.ox[i] ?? 0;
      const targetY = this.oy[i] ?? 0;
      const r1 = Math.sin(i * 19.31 + targetX * 0.17) * 0.5 + 0.5;
      const r2 = Math.cos(i * 23.71 + targetY * 0.13) * 0.5 + 0.5;

      this.springK[i] = 0.055 + r1 * 0.042;
      this.damping[i] = 0.82 + r2 * 0.06;

      if (skipIntro) {
        this.x[i] = targetX;
        this.y[i] = targetY;
        this.energy[i] = sampled.dissolveAmt[i] ?? 0;
      } else {
        // Sutil convergencia inicial desde la profundidad de la letra
        const dx = targetX - cx;
        const dy = targetY - cy;
        this.x[i] = cx + dx * (1.06 + r1 * 0.18) + (r2 - 0.5) * 32;
        this.y[i] = cy + dy * (1.06 + r2 * 0.18) + (r1 - 0.5) * 24;
        this.energy[i] = 0.25 + (sampled.dissolveAmt[i] ?? 0) * 0.4;
      }
    }

    this.uploadBufferLayout();
  }

  private uploadBufferLayout(): void {
    const gl = this.gl;
    if (gl === null || this.vbo === null) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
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
  }

  public render(elapsedSec: number, dtSec: number): void {
    const gl = this.gl;
    if (
      gl === null ||
      this.contextLost ||
      this.prog === null ||
      this.vao === null ||
      this.vbo === null ||
      this.count === 0
    ) {
      return;
    }

    const safeDt = Math.min(Math.max(dtSec, 0.001), 0.05);
    const frameScale = safeDt * 60.0;

    this.curOverdrive = expDecay(this.curOverdrive, FRAME_INPUT.easterOverdrive, 4.0, safeDt);

    const pulseTrigger = FRAME_INPUT.easterPulse > this.lastPulseVal + 0.25;
    this.lastPulseVal = FRAME_INPUT.easterPulse;

    const radius = this.cssWidth < 640 ? 86 : 134;
    const radiusSq = radius * radius;
    const invRadius = 1 / radius;
    const speedMag = Math.min(Math.hypot(this.pointerSpeedX, this.pointerSpeedY), 46);
    const pushBase = 13.5 + speedMag * 0.42;
    const pointerMotionX = Math.max(Math.min(this.pointerSpeedX * 0.14, 5.5), -5.5);
    const pointerMotionY = Math.max(Math.min(this.pointerSpeedY * 0.14, 5.5), -5.5);

    this.pointerSpeedX *= Math.exp(-safeDt * 9.0);
    this.pointerSpeedY *= Math.exp(-safeDt * 9.0);

    const cx = this.cssWidth * 0.5;
    const cy = this.cssHeight * 0.5;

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
    const driftAmp = this.driftAmp;
    const driftPhase = this.driftPhase;
    const springK = this.springK;
    const damping = this.damping;
    const energy = this.energy;
    const vtx = this.vertexData;

    for (let i = 0; i < n; i += 1) {
      const targetX = ox[i] ?? 0;
      const targetY = oy[i] ?? 0;
      const amp = driftAmp[i] ?? 0;
      const phase = driftPhase[i] ?? 0;

      const restX =
        amp > 0 ? targetX + Math.cos(elapsedSec * 1.15 + phase) * amp : targetX;
      const restY =
        amp > 0 ? targetY + Math.sin(elapsedSec * 0.95 + phase * 1.3) * amp : targetY;

      let curX = px[i] ?? restX;
      let curY = py[i] ?? restY;
      let velX = pvx[i] ?? 0;
      let velY = pvy[i] ?? 0;
      let eVal = energy[i] ?? 0;

      if (pulseTrigger) {
        const pdx = curX - cx;
        const pdy = curY - cy;
        const pLen = Math.max(Math.hypot(pdx, pdy), 1);
        velX += (pdx / pLen) * 16.0;
        velY += (pdy / pLen) * 16.0;
        eVal = Math.max(eVal, 0.95);
      }

      if (this.pointerActive) {
        const dx = curX - this.pointerX;
        const dy = curY - this.pointerY;
        const distSq = dx * dx + dy * dy;

        if (distSq < radiusSq) {
          const dist = Math.max(Math.sqrt(distSq), 0.5);
          const falloff = Math.pow(1 - dist * invRadius, 1.65);
          const nx = dx / dist;
          const ny = dy / dist;
          const swirlX = -ny * 0.35;
          const swirlY = nx * 0.35;

          const impulse = pushBase * falloff * frameScale;
          velX += (nx + swirlX) * impulse + pointerMotionX * falloff;
          velY += (ny + swirlY) * impulse + pointerMotionY * falloff;
          eVal = Math.max(eVal, falloff * 1.15);
        }
      }

      // Retorno por resorte amortiguado independiente de velocidad de refresco
      const k = (springK[i] ?? 0.068) * frameScale;
      const damp = Math.pow(damping[i] ?? 0.85, frameScale);
      velX = (velX + (restX - curX) * k) * damp;
      velY = (velY + (restY - curY) * k) * damp;

      curX += velX * frameScale;
      curY += velY * frameScale;

      const disp = Math.hypot(curX - restX, curY - restY);
      const dispEnergy = Math.min(disp * 0.025, 1.0);
      eVal = Math.max(dispEnergy, eVal * Math.exp(-safeDt * 3.4));

      px[i] = curX;
      py[i] = curY;
      pvx[i] = velX;
      pvy[i] = velY;
      energy[i] = eVal;

      const base = i * FLOATS_PER_VERTEX;
      vtx[base] = curX;
      vtx[base + 1] = curY;
      // Sólido en reposo; se separa en chispas finas al repelerse con el cursor
      vtx[base + 2] = Math.max(1.2, (size[i] ?? 2) * (1 - Math.min(eVal, 1.0) * 0.34));
      vtx[base + 3] = baseAlpha[i] ?? 1;
      vtx[base + 4] = eVal;
      vtx[base + 5] = shade[i] ?? 0.9;
    }

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.useProgram(this.prog.program);
    gl.uniform2f(this.prog.uResolution, this.cssWidth, this.cssHeight);
    gl.uniform1f(this.prog.uDpr, this.dpr);
    gl.uniform1f(this.prog.uTime, elapsedSec);
    gl.uniform1f(this.prog.uOverdrive, this.curOverdrive);

    gl.bindVertexArray(this.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vbo);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.vertexData);
    gl.drawArrays(gl.POINTS, 0, this.count);
    gl.bindVertexArray(null);
    gl.bindBuffer(gl.ARRAY_BUFFER, null);
  }

  private disposeGlOnly(): void {
    const gl = this.gl;
    if (gl === null) return;
    if (this.prog !== null) {
      gl.deleteProgram(this.prog.program);
      this.prog = null;
    }
    if (this.vbo !== null) {
      gl.deleteBuffer(this.vbo);
      this.vbo = null;
    }
    if (this.vao !== null) {
      gl.deleteVertexArray(this.vao);
      this.vao = null;
    }
  }

  public dispose(): void {
    this.canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound);
    this.disposeGlOnly();
    this.gl = null;
  }
}
