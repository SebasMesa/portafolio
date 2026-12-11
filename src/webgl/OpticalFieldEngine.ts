import fullscreenVertSrc from './shaders/fullscreen.vert.glsl?raw';
import trailFragSrc from './shaders/trail.frag.glsl?raw';
import opticalFieldFragSrc from './shaders/opticalField.frag.glsl?raw';
import { OPTICAL_MOODS, type OpticalMoodId } from '../config/theme.config.ts';
import type { FboFormat, TierSpec } from '../config/quality.config.ts';
import { clampDpr, computePointerImpulse, expDecay } from './opticalMath.ts';

export interface OpticalFrameInput {
  readonly scrollProgress: number;
  readonly scrollVelocity: number;
  readonly pointerX: number;
  readonly pointerY: number;
  readonly pointerVx: number;
  readonly pointerVy: number;
  readonly pointerActive: boolean;
}

interface PingPongBuffer {
  readonly fbo: WebGLFramebuffer;
  readonly texture: WebGLTexture;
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

function createPingPongTarget(
  gl: WebGL2RenderingContext,
  size: number,
  useHalfFloat: boolean,
): PingPongBuffer | null {
  const texture = gl.createTexture();
  const fbo = gl.createFramebuffer();

  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

  const internalFormat = useHalfFloat ? gl.RGBA16F : gl.RGBA8;
  const type = useHalfFloat ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, size, size, 0, gl.RGBA, type, null);

  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.bindTexture(gl.TEXTURE_2D, null);

  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(texture);
    return null;
  }

  return { fbo, texture };
}

/**
 * Motor WebGL2 de 2 pases (FBO ping-pong de inercia + refracción óptica seda-vidrio).
 * Cero dependencias de Three.js y cero allocations por frame dentro de render().
 */
export class OpticalFieldEngine {
  private readonly canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private trailProg: ProgramLocations | null = null;
  private fieldProg: ProgramLocations | null = null;
  private pingPong: [PingPongBuffer, PingPongBuffer] | null = null;
  private pingPongIndex = 0;
  private isFloatFbo = false;
  private fboSize = 160;
  private tierSpec: TierSpec;
  private contextLost = false;

  private widthPx = 1;
  private heightPx = 1;
  private currentDpr = 1;

  private targetMoodId: OpticalMoodId = 'mineral';
  // Valores mutables interpolados por frame (sin asignaciones)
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
  private curCausticStrength: number = OPTICAL_MOODS.mineral.causticStrength;

  private readonly onContextLostBound: (e: Event) => void;
  private readonly onContextRestoredBound: () => void;

  constructor(canvas: HTMLCanvasElement, tierSpec: TierSpec) {
    this.canvas = canvas;
    this.tierSpec = tierSpec;
    this.fboSize = Math.max(64, tierSpec.fboSize || 96);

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

  public init(): { ok: boolean; fboFormat: FboFormat; gl: WebGL2RenderingContext | null } {
    const gl = this.canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false,
    });
    if (gl === null) {
      return { ok: false, fboFormat: 'css-fallback', gl: null };
    }
    this.gl = gl;
    const ready = this.initGlResources();
    if (!ready) {
      this.disposeGlOnly();
      return { ok: false, fboFormat: 'css-fallback', gl: null };
    }
    return {
      ok: true,
      fboFormat: this.isFloatFbo ? 'RGBA16F' : 'RGBA8',
      gl,
    };
  }

  private initGlResources(): boolean {
    const gl = this.gl;
    if (gl === null) return false;

    this.disposeGlOnly();

    this.vao = gl.createVertexArray();

    const trailProg = createProgram(gl, fullscreenVertSrc, trailFragSrc, [
      'uPrevTrail',
      'uTexelSize',
      'uPointer',
      'uPointerVelocity',
      'uScrollImpulse',
      'uDt',
      'uIsFloat',
      'uPointerActive',
    ]);

    const fieldProg = createProgram(gl, fullscreenVertSrc, opticalFieldFragSrc, [
      'uTrailTex',
      'uResolution',
      'uTime',
      'uScrollOffset',
      'uIsFloat',
      'uOctaves',
      'uEnableDispersion',
      'uCoreColor',
      'uCausticColor',
      'uSheenColor',
      'uLightMode',
      'uCausticStrength',
    ]);

    if (trailProg === null || fieldProg === null) {
      if (trailProg !== null) gl.deleteProgram(trailProg.program);
      if (fieldProg !== null) gl.deleteProgram(fieldProg.program);
      return false;
    }

    this.trailProg = trailProg;
    this.fieldProg = fieldProg;

    // Intento RGBA16F con fallback transparente a RGBA8
    const hasFloatExt =
      gl.getExtension('EXT_color_buffer_float') !== null ||
      gl.getExtension('EXT_color_buffer_half_float') !== null;
    gl.getExtension('OES_texture_float_linear');
    gl.getExtension('OES_texture_half_float_linear');

    let bufferA: PingPongBuffer | null = null;
    let bufferB: PingPongBuffer | null = null;
    let useFloat = false;

    if (hasFloatExt) {
      bufferA = createPingPongTarget(gl, this.fboSize, true);
      bufferB = bufferA !== null ? createPingPongTarget(gl, this.fboSize, true) : null;
      if (bufferA !== null && bufferB !== null) {
        useFloat = true;
      } else {
        if (bufferA !== null) {
          gl.deleteFramebuffer(bufferA.fbo);
          gl.deleteTexture(bufferA.texture);
        }
        if (bufferB !== null) {
          gl.deleteFramebuffer(bufferB.fbo);
          gl.deleteTexture(bufferB.texture);
        }
        bufferA = null;
        bufferB = null;
      }
    }

    if (bufferA === null || bufferB === null) {
      bufferA = createPingPongTarget(gl, this.fboSize, false);
      bufferB = createPingPongTarget(gl, this.fboSize, false);
      useFloat = false;
    }

    if (bufferA === null || bufferB === null) {
      if (bufferA !== null) {
        gl.deleteFramebuffer(bufferA.fbo);
        gl.deleteTexture(bufferA.texture);
      }
      if (bufferB !== null) {
        gl.deleteFramebuffer(bufferB.fbo);
        gl.deleteTexture(bufferB.texture);
      }
      return false;
    }

    this.isFloatFbo = useFloat;
    this.pingPong = [bufferA, bufferB];
    this.pingPongIndex = 0;

    // Inicializar ambos FBOs en estado neutro (0.5 para RGBA8, 0.0 para float)
    const neutral = useFloat ? 0.0 : 0.5;
    for (const target of this.pingPong) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      gl.clearColor(neutral, neutral, 0.0, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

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
    if (this.gl === null || this.pingPong === null) return 'css-fallback';
    return this.isFloatFbo ? 'RGBA16F' : 'RGBA8';
  }

  public render(elapsedSec: number, dtSec: number, input: OpticalFrameInput): void {
    const gl = this.gl;
    if (
      gl === null ||
      this.contextLost ||
      this.vao === null ||
      this.trailProg === null ||
      this.fieldProg === null ||
      this.pingPong === null
    ) {
      return;
    }

    const safeDt = Math.min(Math.max(dtSec, 0.001), 0.05);
    const mood = OPTICAL_MOODS[this.targetMoodId];
    const lambda = 4.2;

    this.curCoreR = expDecay(this.curCoreR, mood.core[0], lambda, safeDt);
    this.curCoreG = expDecay(this.curCoreG, mood.core[1], lambda, safeDt);
    this.curCoreB = expDecay(this.curCoreB, mood.core[2], lambda, safeDt);

    this.curCausticR = expDecay(this.curCausticR, mood.caustic[0], lambda, safeDt);
    this.curCausticG = expDecay(this.curCausticG, mood.caustic[1], lambda, safeDt);
    this.curCausticB = expDecay(this.curCausticB, mood.caustic[2], lambda, safeDt);

    this.curSheenR = expDecay(this.curSheenR, mood.sheen[0], lambda, safeDt);
    this.curSheenG = expDecay(this.curSheenG, mood.sheen[1], lambda, safeDt);
    this.curSheenB = expDecay(this.curSheenB, mood.sheen[2], lambda, safeDt);

    this.curLightMode = expDecay(this.curLightMode, mood.lightMode, 5.2, safeDt);
    this.curCausticStrength = expDecay(
      this.curCausticStrength,
      mood.causticStrength,
      lambda,
      safeDt,
    );

    const readTarget = this.pingPongIndex === 0 ? this.pingPong[0] : this.pingPong[1];
    const writeIndex = this.pingPongIndex === 0 ? 1 : 0;
    const writeTarget = writeIndex === 0 ? this.pingPong[0] : this.pingPong[1];

    gl.bindVertexArray(this.vao);

    // Pase 1: FBO ping-pong de estela táctil
    gl.bindFramebuffer(gl.FRAMEBUFFER, writeTarget.fbo);
    gl.viewport(0, 0, this.fboSize, this.fboSize);
    gl.useProgram(this.trailProg.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, readTarget.texture);
    gl.uniform1i(this.trailProg.uniforms['uPrevTrail'] ?? null, 0);
    gl.uniform2f(
      this.trailProg.uniforms['uTexelSize'] ?? null,
      1.0 / this.fboSize,
      1.0 / this.fboSize,
    );
    gl.uniform2f(
      this.trailProg.uniforms['uPointer'] ?? null,
      input.pointerX,
      1.0 - input.pointerY,
    );

    const impulseScale = computePointerImpulse(input.pointerVx, input.pointerVy) > 0 ? 1.0 : 0.0;
    gl.uniform2f(
      this.trailProg.uniforms['uPointerVelocity'] ?? null,
      input.pointerVx * impulseScale,
      -input.pointerVy * impulseScale,
    );
    gl.uniform1f(this.trailProg.uniforms['uScrollImpulse'] ?? null, input.scrollVelocity);
    gl.uniform1f(this.trailProg.uniforms['uDt'] ?? null, safeDt);
    gl.uniform1f(this.trailProg.uniforms['uIsFloat'] ?? null, this.isFloatFbo ? 1.0 : 0.0);
    gl.uniform1f(this.trailProg.uniforms['uPointerActive'] ?? null, input.pointerActive ? 1.0 : 0.0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    this.pingPongIndex = writeIndex;

    // Pase 2: Composición óptica a pantalla completa
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.widthPx, this.heightPx);
    gl.useProgram(this.fieldProg.program);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, writeTarget.texture);
    gl.uniform1i(this.fieldProg.uniforms['uTrailTex'] ?? null, 0);
    gl.uniform2f(this.fieldProg.uniforms['uResolution'] ?? null, this.widthPx, this.heightPx);
    gl.uniform1f(this.fieldProg.uniforms['uTime'] ?? null, elapsedSec);
    gl.uniform1f(this.fieldProg.uniforms['uScrollOffset'] ?? null, input.scrollProgress);
    gl.uniform1f(this.fieldProg.uniforms['uIsFloat'] ?? null, this.isFloatFbo ? 1.0 : 0.0);
    gl.uniform1f(this.fieldProg.uniforms['uOctaves'] ?? null, this.tierSpec.fbmOctaves);
    gl.uniform1f(
      this.fieldProg.uniforms['uEnableDispersion'] ?? null,
      this.tierSpec.enableDispersion ? 1.0 : 0.0,
    );
    gl.uniform3f(
      this.fieldProg.uniforms['uCoreColor'] ?? null,
      this.curCoreR,
      this.curCoreG,
      this.curCoreB,
    );
    gl.uniform3f(
      this.fieldProg.uniforms['uCausticColor'] ?? null,
      this.curCausticR,
      this.curCausticG,
      this.curCausticB,
    );
    gl.uniform3f(
      this.fieldProg.uniforms['uSheenColor'] ?? null,
      this.curSheenR,
      this.curSheenG,
      this.curSheenB,
    );
    gl.uniform1f(this.fieldProg.uniforms['uLightMode'] ?? null, this.curLightMode);
    gl.uniform1f(this.fieldProg.uniforms['uCausticStrength'] ?? null, this.curCausticStrength);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }

  private disposeGlOnly(): void {
    const gl = this.gl;
    if (gl === null) return;
    if (this.pingPong !== null) {
      for (const target of this.pingPong) {
        gl.deleteFramebuffer(target.fbo);
        gl.deleteTexture(target.texture);
      }
      this.pingPong = null;
    }
    if (this.trailProg !== null) {
      gl.deleteProgram(this.trailProg.program);
      this.trailProg = null;
    }
    if (this.fieldProg !== null) {
      gl.deleteProgram(this.fieldProg.program);
      this.fieldProg = null;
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
