import * as THREE from 'three';
import type { TierSpec } from '../config/quality.config.ts';
import type { PaletteDefinition } from '../config/theme.config.ts';
import noiseGlsl from './noise.glsl?raw';
import translucentBlockVertGlsl from './translucentBlock.vert.glsl?raw';
import translucentBlockFragGlsl from './translucentBlock.frag.glsl?raw';
import waterSurfaceVertGlsl from './waterSurface.vert.glsl?raw';
import waterSurfaceFragGlsl from './waterSurface.frag.glsl?raw';
import sunShaftVertGlsl from './sunShaft.vert.glsl?raw';
import sunShaftFragGlsl from './sunShaft.frag.glsl?raw';
import dustMotesVertGlsl from './dustMotes.vert.glsl?raw';
import dustMotesFragGlsl from './dustMotes.frag.glsl?raw';

export const MAX_RIPPLE_COUNT = 6;

export interface TranslucentBlockUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uDuskFactor: THREE.IUniform<number>;
  uUpwardGlow: THREE.IUniform<number>;
  uHdrOutput: THREE.IUniform<number>;
  uPointerBias: THREE.IUniform<THREE.Vector2>;
  uBlockHalfSize: THREE.IUniform<THREE.Vector3>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uGlazeAbsorption: THREE.IUniform<THREE.Color>;
  uGlazeBody: THREE.IUniform<THREE.Color>;
  uCausticColor: THREE.IUniform<THREE.Color>;
  uDuskGlowColor: THREE.IUniform<THREE.Color>;
  uBasaltColor: THREE.IUniform<THREE.Color>;
  uIorGlaze: THREE.IUniform<number>;
  uGlazeThickness: THREE.IUniform<number>;
  uAbsorptionDensity: THREE.IUniform<number>;
  uGlazeRoughness: THREE.IUniform<number>;
}

export interface WaterUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uScrollEnergy: THREE.IUniform<number>;
  uDuskFactor: THREE.IUniform<number>;
  uDuskZoneX: THREE.IUniform<number>;
  uThresholdEndX: THREE.IUniform<number>;
  uCampusCenterX: THREE.IUniform<number>;
  uHdrOutput: THREE.IUniform<number>;
  uPointerBias: THREE.IUniform<THREE.Vector2>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uWaterObsidian: THREE.IUniform<THREE.Color>;
  uGlazeBody: THREE.IUniform<THREE.Color>;
  uCausticColor: THREE.IUniform<THREE.Color>;
  uDuskGlowColor: THREE.IUniform<THREE.Color>;
  uIorWater: THREE.IUniform<number>;
  uRipples: THREE.IUniform<THREE.Vector4[]>;
}

export interface SunShaftUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uDuskFactor: THREE.IUniform<number>;
  uHdrOutput: THREE.IUniform<number>;
  uBeamColumns: THREE.IUniform<number>;
  uBeamIntensity: THREE.IUniform<number>;
  uDuskOnly: THREE.IUniform<number>;
  uGlazeBody: THREE.IUniform<THREE.Color>;
  uCausticColor: THREE.IUniform<THREE.Color>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uDuskGlowColor: THREE.IUniform<THREE.Color>;
}

export interface DustMotesUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uDpr: THREE.IUniform<number>;
  uReducedMotion: THREE.IUniform<number>;
  uDuskFactor: THREE.IUniform<number>;
  uCausticColor: THREE.IUniform<THREE.Color>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uDuskGlowColor: THREE.IUniform<THREE.Color>;
}

export interface StoneInjectedUniforms {
  uTime: THREE.IUniform<number>;
  uWaterLevel: THREE.IUniform<number>;
  uDuskFactor: THREE.IUniform<number>;
  uDuskZoneX: THREE.IUniform<number>;
  uCampusCenterX: THREE.IUniform<number>;
  uCausticColor: THREE.IUniform<THREE.Color>;
  uDuskGlowColor: THREE.IUniform<THREE.Color>;
}

export interface SanctuaryStoneMaterials {
  readonly basalt: THREE.MeshStandardMaterial;
  readonly travertine: THREE.MeshStandardMaterial;
  readonly bronze: THREE.MeshStandardMaterial;
  readonly sharedUniforms: StoneInjectedUniforms;
  readonly dispose: () => void;
}

export interface RippleSyncTarget {
  readonly uPointerBias: THREE.IUniform<THREE.Vector2>;
  readonly uRipples?: THREE.IUniform<THREE.Vector4[]>;
}

function buildDefinesPrefix(spec: TierSpec): string {
  const lines: string[] = [
    `#define MAX_RIPPLES ${String(spec.maxRipples)}`,
    `#define WAVE_OCTAVES ${String(spec.waveOctaves)}`,
  ];
  if (spec.tier === 'high') lines.push('#define TIER_HIGH 1');
  if (spec.enableFbm) lines.push('#define ENABLE_FBM 1');
  if (spec.enableDispersion) lines.push('#define ENABLE_DISPERSION 1');
  return `${lines.join('\n')}\n`;
}

export function writeSunDirection(target: THREE.Vector3, elevationDeg: number): THREE.Vector3 {
  const rad = THREE.MathUtils.degToRad(elevationDeg);
  // Sol incide desde detras del muro norte/oeste hacia el interior del santuario (+z, +x)
  return target.set(-Math.cos(rad) * 0.34, Math.sin(rad), -Math.cos(rad) * 0.94).normalize();
}

export function createRippleRing(): THREE.Vector4[] {
  return Array.from({ length: MAX_RIPPLE_COUNT }, () => new THREE.Vector4(0, 0, -100, 0));
}

export function createTranslucentBlockMaterial(
  palette: PaletteDefinition,
  spec: TierSpec,
  options: {
    readonly blockHalfSize: readonly [number, number, number];
    readonly upwardGlow?: number;
  },
): { material: THREE.ShaderMaterial; uniforms: TranslucentBlockUniforms } {
  const { shader } = palette;
  const prefix = buildDefinesPrefix(spec);

  const uniforms: TranslucentBlockUniforms = {
    uTime: { value: 0 },
    uDuskFactor: { value: 0 },
    uUpwardGlow: { value: options.upwardGlow ?? 0 },
    uHdrOutput: { value: spec.enablePostProcessing ? 1 : 0 },
    uPointerBias: { value: new THREE.Vector2(0, 0) },
    uBlockHalfSize: {
      value: new THREE.Vector3(
        options.blockHalfSize[0],
        options.blockHalfSize[1],
        options.blockHalfSize[2],
      ),
    },
    uSunDir: { value: writeSunDirection(new THREE.Vector3(), shader.sunElevationDeg) },
    uSunColor: { value: new THREE.Color(shader.sunColor) },
    uGlazeAbsorption: { value: new THREE.Color(shader.glazeAbsorption) },
    uGlazeBody: { value: new THREE.Color(shader.glazeBody) },
    uCausticColor: { value: new THREE.Color(shader.causticColor) },
    uDuskGlowColor: { value: new THREE.Color(shader.duskGlowColor) },
    uBasaltColor: { value: new THREE.Color(shader.basaltColor) },
    uIorGlaze: { value: shader.iorGlaze },
    uGlazeThickness: { value: shader.glazeThickness },
    uAbsorptionDensity: { value: shader.absorptionDensity },
    uGlazeRoughness: { value: shader.glazeRoughness },
  };

  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: `${prefix}${translucentBlockVertGlsl}`,
    fragmentShader: `${prefix}${noiseGlsl}\n${translucentBlockFragGlsl}`,
  });

  return { material, uniforms };
}

export function createWaterMaterial(
  palette: PaletteDefinition,
  spec: TierSpec,
  options: {
    readonly duskZoneX: number;
    readonly thresholdEndX: number;
    readonly campusCenterX: number;
  },
): { material: THREE.ShaderMaterial; uniforms: WaterUniforms } {
  const { shader } = palette;
  const prefix = buildDefinesPrefix(spec);

  const uniforms: WaterUniforms = {
    uTime: { value: 0 },
    uScrollEnergy: { value: 0 },
    uDuskFactor: { value: 0 },
    uDuskZoneX: { value: options.duskZoneX },
    uThresholdEndX: { value: options.thresholdEndX },
    uCampusCenterX: { value: options.campusCenterX },
    uHdrOutput: { value: spec.enablePostProcessing ? 1 : 0 },
    uPointerBias: { value: new THREE.Vector2(0, 0) },
    uSunDir: { value: writeSunDirection(new THREE.Vector3(), shader.sunElevationDeg) },
    uSunColor: { value: new THREE.Color(shader.sunColor) },
    uWaterObsidian: { value: new THREE.Color(shader.waterObsidian) },
    uGlazeBody: { value: new THREE.Color(shader.glazeBody) },
    uCausticColor: { value: new THREE.Color(shader.causticColor) },
    uDuskGlowColor: { value: new THREE.Color(shader.duskGlowColor) },
    uIorWater: { value: shader.iorWater },
    uRipples: { value: createRippleRing() },
  };

  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: `${prefix}${noiseGlsl}\n${waterSurfaceVertGlsl}`,
    fragmentShader: `${prefix}${noiseGlsl}\n${waterSurfaceFragGlsl}`,
    transparent: true,
    depthWrite: false,
  });

  return { material, uniforms };
}

export function createSunShaftMaterial(
  palette: PaletteDefinition,
  spec: TierSpec,
  options: {
    readonly columns: number;
    readonly intensity: number;
    readonly duskOnly?: boolean;
  },
): { material: THREE.ShaderMaterial; uniforms: SunShaftUniforms } {
  const { shader } = palette;
  const uniforms: SunShaftUniforms = {
    uTime: { value: 0 },
    uDuskFactor: { value: 0 },
    uHdrOutput: { value: spec.enablePostProcessing ? 1 : 0 },
    uBeamColumns: { value: options.columns },
    uBeamIntensity: { value: options.intensity },
    uDuskOnly: { value: options.duskOnly ? 1 : 0 },
    uGlazeBody: { value: new THREE.Color(shader.glazeBody) },
    uCausticColor: { value: new THREE.Color(shader.causticColor) },
    uSunColor: { value: new THREE.Color(shader.sunColor) },
    uDuskGlowColor: { value: new THREE.Color(shader.duskGlowColor) },
  };

  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: sunShaftVertGlsl,
    fragmentShader: sunShaftFragGlsl,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  return { material, uniforms };
}

export function createDustMotesMaterial(
  palette: PaletteDefinition,
  dpr: number,
  reducedMotion: boolean,
): { material: THREE.ShaderMaterial; uniforms: DustMotesUniforms } {
  const { shader } = palette;
  const uniforms: DustMotesUniforms = {
    uTime: { value: 0 },
    uDpr: { value: dpr },
    uReducedMotion: { value: reducedMotion ? 1 : 0 },
    uDuskFactor: { value: 0 },
    uCausticColor: { value: new THREE.Color(shader.causticColor) },
    uSunColor: { value: new THREE.Color(shader.sunColor) },
    uDuskGlowColor: { value: new THREE.Color(shader.duskGlowColor) },
  };

  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: dustMotesVertGlsl,
    fragmentShader: dustMotesFragGlsl,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return { material, uniforms };
}

/**
 * Genera un gobo RGB procedural en CanvasTexture representando la celosia de bloques vitreos
 * de ACTIVE_PALETTE para ser proyectada por la SpotLight principal con sombras suaves.
 */
export function createSpotLatticeTexture(palette: PaletteDefinition): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#040605';
    ctx.fillRect(0, 0, size, size);

    const cols = 4;
    const rows = 5;
    const pad = 18;
    const mullion = 7;
    const innerW = size - pad * 2;
    const innerH = size - pad * 2;
    const cellW = (innerW - mullion * (cols - 1)) / cols;
    const cellH = (innerH - mullion * (rows - 1)) / rows;

    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = pad + c * (cellW + mullion);
        const y = pad + r * (cellH + mullion);
        const cx = x + cellW * 0.5;
        const cy = y + cellH * 0.5;

        const radGrad = ctx.createRadialGradient(
          cx,
          cy,
          cellW * 0.08,
          cx,
          cy,
          Math.max(cellW, cellH) * 0.72,
        );
        radGrad.addColorStop(0, palette.shader.causticColor);
        radGrad.addColorStop(0.58, palette.shader.glazeBody);
        radGrad.addColorStop(1, palette.shader.glazeAbsorption);

        ctx.fillStyle = radGrad;
        ctx.fillRect(x, y, cellW, cellH);

        // Micro-destello central de vidrio colado
        ctx.fillStyle = 'rgba(255, 250, 240, 0.28)';
        ctx.fillRect(x + cellW * 0.25, y + cellH * 0.22, cellW * 0.5, cellH * 0.56);
      }
    }

    // Viñeta radial suave para que los bordes del foco se fundan con la penumbra
    const vignette = ctx.createRadialGradient(
      size * 0.5,
      size * 0.5,
      size * 0.24,
      size * 0.5,
      size * 0.5,
      size * 0.5,
    );
    vignette.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vignette.addColorStop(0.75, 'rgba(0, 0, 0, 0.35)');
    vignette.addColorStop(1, 'rgba(0, 0, 0, 1)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, size, size);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;
  return texture;
}

function hash2D(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function createProceduralStoneTextures(
  baseHex: string,
  variant: 'basalt' | 'travertine',
  repeatX: number,
  repeatY: number,
): {
  readonly map: THREE.CanvasTexture;
  readonly bumpMap: THREE.CanvasTexture;
  readonly roughnessMap: THREE.CanvasTexture;
  readonly dispose: () => void;
} {
  const size = 256;
  const albedoCanvas = document.createElement('canvas');
  const bumpCanvas = document.createElement('canvas');
  const roughCanvas = document.createElement('canvas');
  albedoCanvas.width = bumpCanvas.width = roughCanvas.width = size;
  albedoCanvas.height = bumpCanvas.height = roughCanvas.height = size;

  const baseColor = new THREE.Color(baseHex);
  const rBase = Math.round(baseColor.r * 255);
  const gBase = Math.round(baseColor.g * 255);
  const bBase = Math.round(baseColor.b * 255);

  const aCtx = albedoCanvas.getContext('2d');
  const bCtx = bumpCanvas.getContext('2d');
  const rCtx = roughCanvas.getContext('2d');

  if (aCtx && bCtx && rCtx) {
    const aImg = aCtx.createImageData(size, size);
    const bImg = bCtx.createImageData(size, size);
    const rImg = rCtx.createImageData(size, size);

    for (let y = 0; y < size; y += 1) {
      const strata =
        variant === 'travertine'
          ? Math.sin(y * 0.14) * 0.5 + Math.sin(y * 0.43 + 1.1) * 0.3
          : Math.sin(y * 0.08) * 0.25;
      const jointY = y % 64 < 2 ? 1 : 0;

      for (let x = 0; x < size; x += 1) {
        const idx = (y * size + x) * 4;
        const n1 = hash2D(x * 0.35, y * 0.35);
        const n2 = hash2D(Math.floor(x / 3), Math.floor(y / 2));
        const pore = variant === 'basalt' ? (n1 > 0.91 ? -0.35 : 0) : n1 > 0.87 ? -0.28 : 0;

        const blockOffset = Math.floor(y / 64) % 2 === 0 ? 0 : 64;
        const jointX = (x + blockOffset) % 128 < 2 ? 1 : 0;
        const joint = Math.max(jointX, jointY);

        const toneMod = 0.86 + n2 * 0.18 + strata * 0.09 + pore * 0.25 - joint * 0.34;
        aImg.data[idx] = Math.max(0, Math.min(255, Math.round(rBase * toneMod)));
        aImg.data[idx + 1] = Math.max(0, Math.min(255, Math.round(gBase * toneMod)));
        aImg.data[idx + 2] = Math.max(0, Math.min(255, Math.round(bBase * toneMod)));
        aImg.data[idx + 3] = 255;

        const bumpVal = Math.max(
          0,
          Math.min(255, Math.round(138 + strata * 26 + (n1 - 0.5) * 42 + pore * 120 - joint * 95)),
        );
        bImg.data[idx] = bumpVal;
        bImg.data[idx + 1] = bumpVal;
        bImg.data[idx + 2] = bumpVal;
        bImg.data[idx + 3] = 255;

        const roughBase = variant === 'basalt' ? 212 : 196;
        const roughVal = Math.max(
          90,
          Math.min(255, Math.round(roughBase + (n2 - 0.5) * 32 - strata * 16 + joint * 30)),
        );
        rImg.data[idx] = roughVal;
        rImg.data[idx + 1] = roughVal;
        rImg.data[idx + 2] = roughVal;
        rImg.data[idx + 3] = 255;
      }
    }

    aCtx.putImageData(aImg, 0, 0);
    bCtx.putImageData(bImg, 0, 0);
    rCtx.putImageData(rImg, 0, 0);
  }

  const configureTex = (
    canvas: HTMLCanvasElement,
    colorSpace: THREE.ColorSpace,
  ): THREE.CanvasTexture => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = colorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.needsUpdate = true;
    return tex;
  };

  const map = configureTex(albedoCanvas, THREE.SRGBColorSpace);
  const bumpMap = configureTex(bumpCanvas, THREE.NoColorSpace);
  const roughnessMap = configureTex(roughCanvas, THREE.NoColorSpace);

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

function patchStoneMaterialForSanctuary(
  material: THREE.MeshStandardMaterial,
  sharedUniforms: StoneInjectedUniforms,
  isTravertine: boolean,
): void {
  material.customProgramCacheKey = () => (isTravertine ? 'sanctuary-travertine-v2' : 'sanctuary-basalt-v2');
  material.onBeforeCompile = (shader) => {
    shader.uniforms['uTime'] = sharedUniforms.uTime;
    shader.uniforms['uWaterLevel'] = sharedUniforms.uWaterLevel;
    shader.uniforms['uDuskFactor'] = sharedUniforms.uDuskFactor;
    shader.uniforms['uDuskZoneX'] = sharedUniforms.uDuskZoneX;
    shader.uniforms['uCampusCenterX'] = sharedUniforms.uCampusCenterX;
    shader.uniforms['uCausticColor'] = sharedUniforms.uCausticColor;
    shader.uniforms['uDuskGlowColor'] = sharedUniforms.uDuskGlowColor;

    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vSanctuaryWorldPos;',
      )
      .replace(
        '#include <project_vertex>',
        '#include <project_vertex>\nvSanctuaryWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vSanctuaryWorldPos;
uniform float uTime;
uniform float uWaterLevel;
uniform float uDuskFactor;
uniform float uDuskZoneX;
uniform float uCampusCenterX;
uniform vec3 uCausticColor;
uniform vec3 uDuskGlowColor;`,
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
float wetBand = 1.0 - smoothstep(-0.02, 0.14, vSanctuaryWorldPos.y - uWaterLevel);
diffuseColor.rgb *= mix(1.0, 0.44, wetBand);`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
float wetGloss = 1.0 - smoothstep(-0.02, 0.14, vSanctuaryWorldPos.y - uWaterLevel);
roughnessFactor = mix(roughnessFactor, 0.16, wetGloss * 0.85);`,
      )
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
float heightOverWater = max(vSanctuaryWorldPos.y - uWaterLevel, 0.0);
float waterBounce = exp(-heightOverWater * 1.45) * (1.0 - smoothstep(0.0, 1.8, heightOverWater));
float beamZoneA = 1.0 - smoothstep(0.0, 2.8, abs(vSanctuaryWorldPos.x - 0.65));
float beamZoneB = 1.0 - smoothstep(0.0, 3.0, abs(vSanctuaryWorldPos.x - uCampusCenterX));
float bounceZone = max(beamZoneA, beamZoneB);
float bounceShimmer = 0.55 + 0.45 * sin(vSanctuaryWorldPos.x * 2.8 + vSanctuaryWorldPos.z * 2.1 + uTime * 1.25);
float travBoost = ${isTravertine ? '1.35' : '0.75'};
reflectedLight.indirectDiffuse += uCausticColor * (waterBounce * bounceZone * bounceShimmer * 0.095 * travBoost * mix(1.0, 0.35, uDuskFactor));
float duskSpatial = smoothstep(uDuskZoneX - 1.2, uDuskZoneX + 1.6, vSanctuaryWorldPos.x);
float upwardWash = exp(-max(vSanctuaryWorldPos.y, 0.0) * 0.72) * duskSpatial * uDuskFactor;
reflectedLight.indirectDiffuse += uDuskGlowColor * (upwardWash * 0.24);`,
      );
  };
}

export function createStoneMaterialSet(
  palette: PaletteDefinition,
  options: {
    readonly waterLevel: number;
    readonly duskZoneX: number;
    readonly campusCenterX: number;
  },
): SanctuaryStoneMaterials {
  const { shader } = palette;

  const sharedUniforms: StoneInjectedUniforms = {
    uTime: { value: 0 },
    uWaterLevel: { value: options.waterLevel },
    uDuskFactor: { value: 0 },
    uDuskZoneX: { value: options.duskZoneX },
    uCampusCenterX: { value: options.campusCenterX },
    uCausticColor: { value: new THREE.Color(shader.causticColor) },
    uDuskGlowColor: { value: new THREE.Color(shader.duskGlowColor) },
  };

  const basaltTex = createProceduralStoneTextures(shader.basaltColor, 'basalt', 4, 3);
  const travTex = createProceduralStoneTextures(shader.travertineColor, 'travertine', 3, 2);

  const basalt = new THREE.MeshStandardMaterial({
    map: basaltTex.map,
    bumpMap: basaltTex.bumpMap,
    bumpScale: 0.022,
    roughnessMap: basaltTex.roughnessMap,
    roughness: 0.9,
    metalness: 0.05,
  });
  patchStoneMaterialForSanctuary(basalt, sharedUniforms, false);

  const travertine = new THREE.MeshStandardMaterial({
    map: travTex.map,
    bumpMap: travTex.bumpMap,
    bumpScale: 0.03,
    roughnessMap: travTex.roughnessMap,
    roughness: 0.85,
    metalness: 0.03,
  });
  patchStoneMaterialForSanctuary(travertine, sharedUniforms, true);

  const bronze = new THREE.MeshStandardMaterial({
    color: new THREE.Color(shader.bronzeColor),
    roughness: 0.44,
    metalness: 0.68,
  });

  return {
    basalt,
    travertine,
    bronze,
    sharedUniforms,
    dispose: () => {
      basaltTex.dispose();
      travTex.dispose();
      basalt.dispose();
      travertine.dispose();
      bronze.dispose();
    },
  };
}
