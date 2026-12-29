import fullscreenVertSrc from './shaders/fullscreen.vert.glsl?raw';
import sculptureFragSrc from './shaders/sculpture.frag.glsl?raw';
import { OPTICAL_MOODS, type OpticalMoodId } from '../config/theme.config.ts';
import type { FboFormat, TierSpec } from '../config/quality.config.ts';
import { clampDpr, expDecay } from './opticalMath.ts';

export interface OpticalFrameInput {
  readonly scrollProgress: number;
  readonly scrollVelocity: number;
  readonly pointerX: number;
  readonly pointerY: number;
  readonly pointerVx: number;
  readonly pointerVy: number;
  readonly pointerActive: boolean;
  readonly inside: number;
  readonly easterOverdrive: number;
  readonly easterWireframe: number;
  readonly easterPulse: number;
}

interface ProgramLocations {
  readonly program: WebGLProgram;
  readonly uniforms: Readonly<Record<string, WebGLUniformLocation | null>>;
}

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
      console.error('[WebGL2 Shader Error]', info);
    }
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function createProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string,
  uniformNames: readonly string[],
): ProgramLocations | null {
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

  const uniforms: Record<string, WebGLUniformLocation | null> = {};
  for (const name of uniformNames) {
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  return { program, uniforms };
}

/**
 * Motor WebGL2 de escultura 3D Raymarched SDF en tiempo real.
 * Iluminación de estudio con 3 softboxes, Fresnel, iridiscencia controlada y morphing entre capítulos.
 * Cero dependencias de Three.js y cero allocations por frame.
 */
export class OpticalFieldEngine {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private sculptureProg: ProgramLocations | null = null;
  private tierSpec: TierSpec;
  private contextLost = false;

  private widthPx = 1;
  private heightPx = 1;
  private currentDpr = 1;

  private targetMoodId: OpticalMoodId = 'mineral';

  // Estado interpolado sin asignaciones
  private curCoreR = OPTICAL_MOODS.mineral.core[0];
  private curCoreG = OPTICAL_MOODS.mineral.core[1];
  private curCoreB = OPTICAL_MOODS.mineral.core[2];
  private curCausticR = OPTICAL_MOODS.mineral.caustic[0];
  private curCausticG = OPTICAL_MOODS.mineral.caustic[1];
  private curCausticB = OPTICAL_MOODS.mineral.caustic[2];
  private curSheenR = OPTICAL_MOODS.mineral.sheen[0];
  private curSheenG = OPTICAL_MOODS.mineral.sheen[1];
  private curSheenB = OPTICAL_MOODS.mineral.sheen[2];
  private curLightMode: number = OPTICAL_MOODS.mineral.lightMode;
  private curIridescenceAmt: number = OPTICAL_MOODS.mineral.iridescenceAmt;
  private curMorphShape: number = OPTICAL_MOODS.mineral.morphShape;
  private curOffsetX: number = OPTICAL_MOODS.mineral.offsetX;
  private curOffsetZ: number = OPTICAL_MOODS.mineral.offsetZ;
  private curPointerX = 0;
  private curPointerY = 0;
  private curOverdrive = 0;
  private curWireframe = 0;
  private curInside = 0;
  private alphaMode = 0;

  private readonly onContextLostBound: (e: Event) => void;
  private readonly onContextRestoredBound: () => void;

  constructor(canvas: HTMLCanvasElement, tierSpec: TierSpec) {
    this.canvas = canvas;
    this.tierSpec = tierSpec;

    this.onContextLostBound = (event: Event) => {
      event.preventDefault();
      this.contextLost = true;
    };
    this.onContextRestoredBound = () => {
      this.contextLost = false;
      this.initGlResources();
    };

    this.canvas.addEventListener('webglcontextlost', this.onContextLostBound);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound);
  }

  public init(options?: { readonly alpha?: boolean }): {
    ok: boolean;
    fboFormat: FboFormat;
    gl: WebGL2RenderingContext | null;
  } {
    const useAlpha = options?.alpha === true;
    this.alphaMode = useAlpha ? 1 : 0;
    const gl = this.canvas.getContext('webgl2', {
      alpha: useAlpha,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: useAlpha,
    });
    if (gl === null) {
      return { ok: false, fboFormat: 'image-fallback', gl: null };
    }
    this.gl = gl;
    const ready = this.initGlResources();
    if (!ready) {
      this.disposeGlOnly();
      return { ok: false, fboFormat: 'image-fallback', gl: null };
    }
    return {
      ok: true,
      fboFormat: 'RAYMARCH-3D',
      gl,
    };
  }

  private initGlResources(): boolean {
    const gl = this.gl;
    if (gl === null) return false;

    this.disposeGlOnly();

    this.vao = gl.createVertexArray();

    const sculptureProg = createProgram(gl, fullscreenVertSrc, sculptureFragSrc, [
      'uResolution',
      'uTime',
      'uPointer',
      'uScrollProgress',
      'uMaxSteps',
      'uEnableAO',
      'uEnableIridescence',
      'uCoreColor',
      'uCausticColor',
      'uSheenColor',
      'uLightMode',
      'uIridescenceAmt',
      'uMorphShape',
      'uSculptureOffset',
      'uInside',
      'uAlphaMode',
      'uEasterOverdrive',
      'uEasterWireframe',
      'uEasterPulse',
    ]);

    if (sculptureProg === null) {
      return false;
    }

    this.sculptureProg = sculptureProg;
    return true;
  }

  public updateTier(tierSpec: TierSpec): void {
    this.tierSpec = tierSpec;
  }

  public setTargetMood(moodId: OpticalMoodId): void {
    this.targetMoodId = moodId;
  }

  public resize(clientWidth: number, clientHeight: number, devicePixelRatio: number): number {
    this.currentDpr = clampDpr(devicePixelRatio, this.tierSpec.maxDpr);
    this.widthPx = Math.max(1, Math.round(clientWidth * this.currentDpr));
    this.heightPx = Math.max(1, Math.round(clientHeight * this.currentDpr));
    if (this.canvas.width !== this.widthPx || this.canvas.height !== this.heightPx) {
      this.canvas.width = this.widthPx;
      this.canvas.height = this.heightPx;
    }
    return this.currentDpr;
  }

  public getDpr(): number {
    return this.currentDpr;
  }

  public getFboFormat(): FboFormat {
    if (this.gl === null || this.sculptureProg === null) return 'image-fallback';
    return 'RAYMARCH-3D';
  }

  public render(elapsedSec: number, dtSec: number, input: OpticalFrameInput): void {
    const gl = this.gl;
    if (
      gl === null ||
      this.contextLost ||
      this.vao === null ||
      this.sculptureProg === null
    ) {
      return;
    }

    const safeDt = Math.min(Math.max(dtSec, 0.001), 0.05);
    const mood = OPTICAL_MOODS[this.targetMoodId];
    const colorLambda = 5.2;
    const shapeLambda = 5.6;

    this.curCoreR = expDecay(this.curCoreR, mood.core[0], colorLambda, safeDt);
    this.curCoreG = expDecay(this.curCoreG, mood.core[1], colorLambda, safeDt);
    this.curCoreB = expDecay(this.curCoreB, mood.core[2], colorLambda, safeDt);

    this.curCausticR = expDecay(this.curCausticR, mood.caustic[0], colorLambda, safeDt);
    this.curCausticG = expDecay(this.curCausticG, mood.caustic[1], colorLambda, safeDt);
    this.curCausticB = expDecay(this.curCausticB, mood.caustic[2], colorLambda, safeDt);

    this.curSheenR = expDecay(this.curSheenR, mood.sheen[0], colorLambda, safeDt);
    this.curSheenG = expDecay(this.curSheenG, mood.sheen[1], colorLambda, safeDt);
    this.curSheenB = expDecay(this.curSheenB, mood.sheen[2], colorLambda, safeDt);

    this.curLightMode = expDecay(this.curLightMode, mood.lightMode, 9.5, safeDt);
    this.curIridescenceAmt = expDecay(
      this.curIridescenceAmt,
      mood.iridescenceAmt,
      colorLambda,
      safeDt,
    );
    this.curMorphShape = expDecay(this.curMorphShape, mood.morphShape, shapeLambda, safeDt);
    this.curOffsetX = expDecay(this.curOffsetX, mood.offsetX, shapeLambda, safeDt);
    this.curOffsetZ = expDecay(this.curOffsetZ, mood.offsetZ, shapeLambda, safeDt);
    this.curOverdrive = expDecay(this.curOverdrive, input.easterOverdrive, 3.6, safeDt);
    this.curWireframe = expDecay(this.curWireframe, input.easterWireframe, 4.2, safeDt);
    this.curInside = expDecay(this.curInside, input.inside, 6.4, safeDt);

    const targetPtrX = input.pointerActive ? (input.pointerX - 0.5) * 2.0 : 0.0;
    const targetPtrY = input.pointerActive ? (0.5 - input.pointerY) * 2.0 : 0.0;
    this.curPointerX = expDecay(this.curPointerX, targetPtrX, 6.0, safeDt);
    this.curPointerY = expDecay(this.curPointerY, targetPtrY, 6.0, safeDt);

    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.widthPx, this.heightPx);
    gl.useProgram(this.sculptureProg.program);

    const u = this.sculptureProg.uniforms;
    gl.uniform2f(u['uResolution'] ?? null, this.widthPx, this.heightPx);
    gl.uniform1f(u['uTime'] ?? null, elapsedSec);
    gl.uniform2f(u['uPointer'] ?? null, this.curPointerX, this.curPointerY);
    gl.uniform1f(u['uScrollProgress'] ?? null, input.scrollProgress);
    gl.uniform1f(u['uMaxSteps'] ?? null, this.tierSpec.maxSteps);
    gl.uniform1f(u['uEnableAO'] ?? null, this.tierSpec.enableAO ? 1.0 : 0.0);
    gl.uniform1f(
      u['uEnableIridescence'] ?? null,
      this.tierSpec.enableIridescence ? 1.0 : 0.0,
    );
    gl.uniform3f(u['uCoreColor'] ?? null, this.curCoreR, this.curCoreG, this.curCoreB);
    gl.uniform3f(
      u['uCausticColor'] ?? null,
      this.curCausticR,
      this.curCausticG,
      this.curCausticB,
    );
    gl.uniform3f(u['uSheenColor'] ?? null, this.curSheenR, this.curSheenG, this.curSheenB);
    gl.uniform1f(u['uLightMode'] ?? null, this.curLightMode);
    gl.uniform1f(u['uIridescenceAmt'] ?? null, this.curIridescenceAmt);
    gl.uniform1f(u['uMorphShape'] ?? null, this.curMorphShape);
    gl.uniform2f(u['uSculptureOffset'] ?? null, this.curOffsetX, this.curOffsetZ);
    gl.uniform1f(u['uInside'] ?? null, this.curInside);
    gl.uniform1f(u['uAlphaMode'] ?? null, this.alphaMode);
    gl.uniform1f(u['uEasterOverdrive'] ?? null, this.curOverdrive);
    gl.uniform1f(u['uEasterWireframe'] ?? null, this.curWireframe);
    gl.uniform1f(u['uEasterPulse'] ?? null, input.easterPulse);

    if (this.alphaMode > 0.5) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  private disposeGlOnly(): void {
    const gl = this.gl;
    if (gl === null) return;
    if (this.sculptureProg !== null) {
      gl.deleteProgram(this.sculptureProg.program);
      this.sculptureProg = null;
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
