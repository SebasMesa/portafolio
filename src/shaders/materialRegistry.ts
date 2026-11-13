import * as THREE from 'three';
import type { TierSpec } from '../config/quality.config.ts';
import type { PaletteDefinition } from '../config/theme.config.ts';
import noiseGlsl from './noise.glsl?raw';
import glazeTileVertGlsl from './glazeTile.vert.glsl?raw';
import glazeTileFragGlsl from './glazeTile.frag.glsl?raw';
import waterSurfaceVertGlsl from './waterSurface.vert.glsl?raw';
import waterSurfaceFragGlsl from './waterSurface.frag.glsl?raw';

export const MAX_RIPPLE_COUNT = 6;

export interface CeramicUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uWaterLevel: THREE.IUniform<number>;
  uCeramicToStoneFactor: THREE.IUniform<number>;
  uStoneTransitionRange: THREE.IUniform<THREE.Vector2>;
  uDuskFactor: THREE.IUniform<number>;
  uDuskZoneX: THREE.IUniform<number>;
  uEastWallX: THREE.IUniform<number>;
  uScrollEnergy: THREE.IUniform<number>;
  uTileScale: THREE.IUniform<THREE.Vector2>;
  uPointerBias: THREE.IUniform<THREE.Vector2>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uStoneColor: THREE.IUniform<THREE.Color>;
  uMortarColor: THREE.IUniform<THREE.Color>;
  uGlazeAbsorption: THREE.IUniform<THREE.Color>;
  uGlazeBody: THREE.IUniform<THREE.Color>;
  uBiscuitWarmth: THREE.IUniform<THREE.Color>;
  uCausticColor: THREE.IUniform<THREE.Color>;
  uDuskGlowColor: THREE.IUniform<THREE.Color>;
  uIorGlaze: THREE.IUniform<number>;
  uGlazeThickness: THREE.IUniform<number>;
  uAbsorptionDensity: THREE.IUniform<number>;
  uGlazeRoughness: THREE.IUniform<number>;
  uStoneRoughness: THREE.IUniform<number>;
  uMortarRoughness: THREE.IUniform<number>;
  uTileEdgePool: THREE.IUniform<number>;
  uRipples: THREE.IUniform<THREE.Vector4[]>;
}

export interface WaterUniforms {
  [uniform: string]: THREE.IUniform<unknown>;
  uTime: THREE.IUniform<number>;
  uScrollEnergy: THREE.IUniform<number>;
  uDuskFactor: THREE.IUniform<number>;
  uDuskZoneX: THREE.IUniform<number>;
  uPointerBias: THREE.IUniform<THREE.Vector2>;
  uSunDir: THREE.IUniform<THREE.Vector3>;
  uSunColor: THREE.IUniform<THREE.Color>;
  uStoneColor: THREE.IUniform<THREE.Color>;
  uGlazeBody: THREE.IUniform<THREE.Color>;
  uCausticColor: THREE.IUniform<THREE.Color>;
  uDuskGlowColor: THREE.IUniform<THREE.Color>;
  uIorWater: THREE.IUniform<number>;
  uRipples: THREE.IUniform<THREE.Vector4[]>;
}

export type PavilionUniformTarget = CeramicUniforms | WaterUniforms;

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
  return target.set(-Math.cos(rad) * 0.44, Math.sin(rad), Math.cos(rad) * 0.89).normalize();
}

export function createRippleRing(): THREE.Vector4[] {
  return Array.from({ length: MAX_RIPPLE_COUNT }, () => new THREE.Vector4(0, 0, -100, 0));
}

export interface CreateCeramicMaterialOptions {
  readonly materialMode: 'glaze' | 'stone';
  readonly tileScale: readonly [number, number];
  readonly waterLevel: number;
  readonly duskZoneX: number;
  readonly eastWallX: number;
  readonly stoneTransitionRange?: readonly [number, number];
  readonly baseStoneFactor?: number;
}

export function createCeramicMaterial(
  palette: PaletteDefinition,
  spec: TierSpec,
  options: CreateCeramicMaterialOptions,
): { material: THREE.ShaderMaterial; uniforms: CeramicUniforms } {
  const { shader } = palette;
  const prefix = buildDefinesPrefix(spec);
  const initialStoneFactor =
    options.baseStoneFactor ?? (options.materialMode === 'stone' ? 1.0 : 0.0);
  const range = options.stoneTransitionRange ?? [0, 0];

  const uniforms: CeramicUniforms = {
    uTime: { value: 0 },
    uWaterLevel: { value: options.waterLevel },
    uCeramicToStoneFactor: { value: initialStoneFactor },
    uStoneTransitionRange: { value: new THREE.Vector2(range[0], range[1]) },
    uDuskFactor: { value: 0 },
    uDuskZoneX: { value: options.duskZoneX },
    uEastWallX: { value: options.eastWallX },
    uScrollEnergy: { value: 0 },
    uTileScale: { value: new THREE.Vector2(options.tileScale[0], options.tileScale[1]) },
    uPointerBias: { value: new THREE.Vector2(0, 0) },
    uSunDir: { value: writeSunDirection(new THREE.Vector3(), shader.sunElevationDeg) },
    uSunColor: { value: new THREE.Color(shader.sunColor) },
    uStoneColor: { value: new THREE.Color(shader.stoneColor) },
    uMortarColor: { value: new THREE.Color(shader.mortarColor) },
    uGlazeAbsorption: { value: new THREE.Color(shader.glazeAbsorption) },
    uGlazeBody: { value: new THREE.Color(shader.glazeBody) },
    uBiscuitWarmth: { value: new THREE.Color(shader.biscuitWarmth) },
    uCausticColor: { value: new THREE.Color(shader.causticColor) },
    uDuskGlowColor: { value: new THREE.Color(shader.duskGlowColor) },
    uIorGlaze: { value: shader.iorGlaze },
    uGlazeThickness: { value: shader.glazeThickness },
    uAbsorptionDensity: { value: shader.absorptionDensity },
    uGlazeRoughness: { value: shader.glazeRoughness },
    uStoneRoughness: { value: shader.stoneRoughness },
    uMortarRoughness: { value: shader.mortarRoughness },
    uTileEdgePool: { value: shader.tileEdgePool },
    uRipples: { value: createRippleRing() },
  };

  const material = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms,
    vertexShader: `${prefix}${glazeTileVertGlsl}`,
    fragmentShader: `${prefix}${noiseGlsl}\n${glazeTileFragGlsl}`,
  });

  return { material, uniforms };
}

export function createWaterMaterial(
  palette: PaletteDefinition,
  spec: TierSpec,
  options: { readonly duskZoneX: number },
): { material: THREE.ShaderMaterial; uniforms: WaterUniforms } {
  const { shader } = palette;
  const prefix = buildDefinesPrefix(spec);

  const uniforms: WaterUniforms = {
    uTime: { value: 0 },
    uScrollEnergy: { value: 0 },
    uDuskFactor: { value: 0 },
    uDuskZoneX: { value: options.duskZoneX },
    uPointerBias: { value: new THREE.Vector2(0, 0) },
    uSunDir: { value: writeSunDirection(new THREE.Vector3(), shader.sunElevationDeg) },
    uSunColor: { value: new THREE.Color(shader.sunColor) },
    uStoneColor: { value: new THREE.Color(shader.stoneColor) },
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
