import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { recordRenderStats, type QualitySnapshot } from '../../config/quality.config.ts';
import type { PaletteDefinition } from '../../config/theme.config.ts';

interface CinematicPostProcessingProps {
  readonly quality: QualitySnapshot;
  readonly palette: PaletteDefinition;
  readonly onFirstFrame?: () => void;
}

const FULLSCREEN_VERT = /* glsl */ `
out vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const BLOOM_EXTRACT_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tDiffuse;
uniform float uThreshold;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec3 c = texture(tDiffuse, vUv).rgb;
  float luma = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float knee = 0.14;
  float soft = luma - uThreshold + knee;
  soft = clamp(soft, 0.0, 2.0 * knee);
  soft = (soft * soft) / (4.0 * knee + 0.0001);
  float contrib = max(soft, luma - uThreshold) / max(luma, 0.0001);
  fragColor = vec4(c * clamp(contrib, 0.0, 1.6), 1.0);
}
`;

const BLOOM_BLUR_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tDiffuse;
uniform vec2 uTexelStep;
in vec2 vUv;
out vec4 fragColor;

void main() {
  vec3 sum = texture(tDiffuse, vUv).rgb * 0.227027;
  sum += texture(tDiffuse, vUv + uTexelStep * 1.384615).rgb * 0.316216;
  sum += texture(tDiffuse, vUv - uTexelStep * 1.384615).rgb * 0.316216;
  sum += texture(tDiffuse, vUv + uTexelStep * 3.230769).rgb * 0.070270;
  sum += texture(tDiffuse, vUv - uTexelStep * 3.230769).rgb * 0.070270;
  fragColor = vec4(sum, 1.0);
}
`;

const COMPOSITE_FRAG = /* glsl */ `
precision highp float;
uniform sampler2D tScene;
uniform sampler2D tBloom;
uniform float uBloomIntensity;
uniform float uGrainIntensity;
uniform float uExposure;
uniform float uTimeJitter;

in vec2 vUv;
out vec4 fragColor;

vec3 acesFilmicToneMapping(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 linearToSrgb(vec3 c) {
  vec3 clamped = clamp(c, 0.0, 1.0);
  vec3 low = clamped * 12.92;
  vec3 high = 1.055 * pow(clamped, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), clamped));
}

float hashGrain(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  vec3 hdr = texture(tScene, vUv).rgb;
  vec3 bloom = texture(tBloom, vUv).rgb;
  vec3 combined = hdr + bloom * uBloomIntensity;

  vec3 mapped = acesFilmicToneMapping(combined * uExposure);

  // Vineteo optico sutil de lente arquitectonica
  vec2 centered = vUv - vec2(0.5);
  float dist = length(centered * vec2(1.08, 0.96));
  float vignette = 1.0 - smoothstep(0.44, 0.96, dist) * 0.24;
  mapped *= vignette;

  // Micro-grano filmico 35mm aplicado en espacio perceptual sRGB (evita amplificacion en negros)
  vec3 srgbOut = linearToSrgb(mapped);
  float luma = dot(srgbOut, vec3(0.2126, 0.7152, 0.0722));
  float grainNoise = hashGrain(gl_FragCoord.xy + vec2(uTimeJitter * 137.0, uTimeJitter * 293.0)) - 0.5;
  float shadowTaper = mix(0.45, 1.0, smoothstep(0.02, 0.25, luma)) * (1.0 - luma * 0.42);
  srgbOut = clamp(srgbOut + grainNoise * uGrainIntensity * shadowTaper, 0.0, 1.0);

  fragColor = vec4(srgbOut, 1.0);
}
`;

function createFullscreenTriangleGeometry(): THREE.BufferGeometry {
  const geom = new THREE.BufferGeometry();
  const vertices = new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]);
  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  return geom;
}

function createHalfFloatTarget(depthBuffer: boolean, samples: number): THREE.WebGLRenderTarget {
  const target = new THREE.WebGLRenderTarget(2, 2, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer,
    stencilBuffer: false,
    samples,
  });
  target.texture.colorSpace = THREE.LinearSRGBColorSpace;
  return target;
}

interface PostProcessingController {
  readonly resize: (width: number, height: number, dpr: number) => void;
  readonly renderFrame: (
    scene: THREE.Scene,
    camera: THREE.Camera,
    delta: number,
    dpr: number,
    elapsedTime: number,
    quality: QualitySnapshot,
    bloomIntensity: number,
  ) => void;
  readonly dispose: () => void;
}

function createPostProcessingController(
  gl: THREE.WebGLRenderer,
  palette: PaletteDefinition,
  antialias: boolean,
): PostProcessingController {
  const maxSamples = gl.capabilities.maxSamples;
  const msaaSamples = antialias ? Math.min(4, maxSamples) : 0;

  const hdrTarget = createHalfFloatTarget(true, msaaSamples);
  const bloomA = createHalfFloatTarget(false, 0);
  const bloomB = createHalfFloatTarget(false, 0);

  const quadGeo = createFullscreenTriangleGeometry();
  const quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const extractScene = new THREE.Scene();
  const blurScene = new THREE.Scene();
  const compositeScene = new THREE.Scene();

  const extractUniforms = {
    tDiffuse: { value: hdrTarget.texture },
    uThreshold: { value: palette.shader.bloomThreshold },
  };
  const extractMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: extractUniforms,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: BLOOM_EXTRACT_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const extractMesh = new THREE.Mesh(quadGeo, extractMat);
  extractMesh.frustumCulled = false;
  extractScene.add(extractMesh);

  const blurTexelStep = new THREE.Vector2(0.002, 0);
  const blurUniforms = {
    tDiffuse: { value: bloomA.texture },
    uTexelStep: { value: blurTexelStep },
  };
  const blurMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: blurUniforms,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: BLOOM_BLUR_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const blurMesh = new THREE.Mesh(quadGeo, blurMat);
  blurMesh.frustumCulled = false;
  blurScene.add(blurMesh);

  const compositeUniforms = {
    tScene: { value: hdrTarget.texture },
    tBloom: { value: bloomA.texture },
    uBloomIntensity: { value: palette.shader.bloomIntensity },
    uGrainIntensity: { value: palette.shader.filmGrainIntensity },
    uExposure: { value: 1.05 },
    uTimeJitter: { value: 0 },
  };
  const compositeMat = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: compositeUniforms,
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: COMPOSITE_FRAG,
    depthTest: false,
    depthWrite: false,
  });
  const compositeMesh = new THREE.Mesh(quadGeo, compositeMat);
  compositeMesh.frustumCulled = false;
  compositeScene.add(compositeMesh);

  const bloomSize = new THREE.Vector2(1, 1);

  gl.toneMapping = THREE.NoToneMapping;
  gl.info.autoReset = false;

  const resize = (width: number, height: number, dpr: number): void => {
    const pw = Math.max(Math.floor(width * dpr), 2);
    const ph = Math.max(Math.floor(height * dpr), 2);
    const bw = Math.max(Math.floor(pw / 4), 2);
    const bh = Math.max(Math.floor(ph / 4), 2);

    hdrTarget.setSize(pw, ph);
    bloomA.setSize(bw, bh);
    bloomB.setSize(bw, bh);
    bloomSize.set(1 / bw, 1 / bh);
  };

  const renderFrame = (
    scene: THREE.Scene,
    camera: THREE.Camera,
    delta: number,
    dpr: number,
    elapsedTime: number,
    quality: QualitySnapshot,
    bloomIntensity: number,
  ): void => {
    gl.info.reset();
    gl.setRenderTarget(hdrTarget);
    gl.clear();
    gl.render(scene, camera);

    recordRenderStats(
      delta,
      gl.info.render.calls,
      gl.info.render.triangles,
      dpr,
      gl.info.memory.geometries,
      gl.info.memory.textures,
    );

    if (quality.spec.enableBloom) {
      gl.setRenderTarget(bloomA);
      gl.render(extractScene, quadCamera);

      const blurPasses = quality.spec.bloomLevels;
      for (let i = 0; i < blurPasses; i += 1) {
        const radius = i === 0 ? 1.0 : 1.85;
        blurUniforms.tDiffuse.value = bloomA.texture;
        blurTexelStep.set(bloomSize.x * radius, 0);
        gl.setRenderTarget(bloomB);
        gl.render(blurScene, quadCamera);

        blurUniforms.tDiffuse.value = bloomB.texture;
        blurTexelStep.set(0, bloomSize.y * radius);
        gl.setRenderTarget(bloomA);
        gl.render(blurScene, quadCamera);
      }
    }

    compositeUniforms.uBloomIntensity.value = quality.spec.enableBloom ? bloomIntensity : 0;
    compositeUniforms.uTimeJitter.value = quality.reducedMotion
      ? 0.42
      : (elapsedTime * 23.17) % 100;

    gl.setRenderTarget(null);
    gl.render(compositeScene, quadCamera);
  };

  const dispose = (): void => {
    gl.info.autoReset = true;
    gl.setRenderTarget(null);
    hdrTarget.dispose();
    bloomA.dispose();
    bloomB.dispose();
    quadGeo.dispose();
    extractMat.dispose();
    blurMat.dispose();
    compositeMat.dispose();
  };

  return { resize, renderFrame, dispose };
}

function configureLowTierRenderer(gl: THREE.WebGLRenderer): void {
  gl.toneMapping = THREE.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  gl.info.autoReset = true;
}

/**
 * Pipeline unico de post-procesado HDR (HalfFloatType, <= 15 KB gzip):
 * ACES Filmic + Bloom selectivo (>= 0.88) + micro-grano 35mm + viñeteado optico.
 * Se desactiva automaticamente en tier 'low' (0 FBOs) para sostener 60 FPS.
 */
export function CinematicPostProcessing({
  quality,
  palette,
  onFirstFrame,
}: CinematicPostProcessingProps) {
  const { gl, scene, camera, size, viewport } = useThree();
  const enabled = quality.spec.enablePostProcessing;
  const controllerRef = useRef<PostProcessingController | null>(null);

  useEffect(() => {
    if (!enabled) {
      configureLowTierRenderer(gl);
      return;
    }

    const controller = createPostProcessingController(gl, palette, quality.spec.antialias);
    controller.resize(size.width, size.height, gl.getPixelRatio());
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
    // size updates are handled by the resize effect below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, gl, palette, quality.spec.antialias]);

  useEffect(() => {
    controllerRef.current?.resize(size.width, size.height, gl.getPixelRatio());
  }, [gl, size.height, size.width, viewport.dpr]);

  useFrame((state, delta) => {
    const controller = controllerRef.current;
    if (!enabled || !controller) return;

    controller.renderFrame(
      scene,
      camera,
      delta,
      viewport.dpr,
      state.clock.elapsedTime,
      quality,
      palette.shader.bloomIntensity,
    );
    onFirstFrame?.();
  }, enabled ? 1 : 0);

  return null;
}
