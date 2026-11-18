export type QualityTier = 'high' | 'medium' | 'low';

export interface TierSpec {
  readonly tier: QualityTier;
  readonly dpr: readonly [number, number];
  readonly antialias: boolean;
  readonly maxRipples: number;
  readonly waveOctaves: number;
  readonly enableFbm: boolean;
  readonly enableDispersion: boolean;
  readonly enableShadows: boolean;
  readonly shadowMapSize: number;
  readonly enablePostProcessing: boolean;
  readonly enableBloom: boolean;
  readonly bloomLevels: number;
  readonly dustParticleCount: number;
}

export interface QualitySnapshot {
  readonly tier: QualityTier;
  readonly spec: TierSpec;
  readonly debugEnabled: boolean;
  readonly forcedByQuery: boolean;
  readonly reducedMotion: boolean;
  readonly gpuRenderer: string;
}

export interface TelemetryStats {
  readonly fps: number;
  readonly frameTimeMs: number;
  readonly drawCalls: number;
  readonly triangles: number;
  readonly dpr: number;
  readonly geometries: number;
  readonly textures: number;
}

interface NavigatorWithHardwareHints extends Navigator {
  readonly deviceMemory?: number;
}

interface UrlQualityFlags {
  readonly forcedTier: QualityTier | null;
  readonly debugEnabled: boolean;
}

const TIER_SPECS: Readonly<Record<QualityTier, TierSpec>> = {
  high: {
    tier: 'high',
    dpr: [1, 2],
    antialias: true,
    maxRipples: 6,
    waveOctaves: 4,
    enableFbm: true,
    enableDispersion: true,
    enableShadows: true,
    shadowMapSize: 1024,
    enablePostProcessing: true,
    enableBloom: true,
    bloomLevels: 2,
    dustParticleCount: 200,
  },
  medium: {
    tier: 'medium',
    dpr: [1, 1.5],
    antialias: true,
    maxRipples: 3,
    waveOctaves: 3,
    enableFbm: true,
    enableDispersion: true,
    enableShadows: true,
    shadowMapSize: 512,
    enablePostProcessing: true,
    enableBloom: true,
    bloomLevels: 1,
    dustParticleCount: 90,
  },
  low: {
    tier: 'low',
    dpr: [1, 1],
    antialias: false,
    maxRipples: 0,
    waveOctaves: 0,
    enableFbm: false,
    enableDispersion: false,
    enableShadows: false,
    shadowMapSize: 0,
    enablePostProcessing: false,
    enableBloom: false,
    bloomLevels: 0,
    dustParticleCount: 0,
  },
};

function isQualityTier(value: string | null): value is QualityTier {
  return value === 'high' || value === 'medium' || value === 'low';
}

export function parseUrlQualityFlags(search: string): UrlQualityFlags {
  const params = new URLSearchParams(search);
  const rawTier = params.get('tier');
  const rawDebug = params.get('debug');
  return {
    forcedTier: isQualityTier(rawTier) ? rawTier : null,
    debugEnabled: rawDebug === '1' || rawDebug === 'true',
  };
}

function readReducedMotionPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function detectInitialTier(reducedMotion: boolean): QualityTier {
  if (typeof navigator === 'undefined') return 'medium';
  const nav = navigator as NavigatorWithHardwareHints;
  const memory = nav.deviceMemory;
  const cores = nav.hardwareConcurrency;

  if (memory !== undefined && memory <= 2) return 'low';
  if (cores <= 2) return 'low';
  if (reducedMotion) return 'medium';
  if ((memory !== undefined && memory <= 4) || cores <= 4) return 'medium';
  return 'high';
}

const initialFlags =
  typeof window !== 'undefined'
    ? parseUrlQualityFlags(window.location.search)
    : { forcedTier: null, debugEnabled: false };

const initialReducedMotion = readReducedMotionPreference();
const initialTier = initialFlags.forcedTier ?? detectInitialTier(initialReducedMotion);

let currentSnapshot: QualitySnapshot = {
  tier: initialTier,
  spec: TIER_SPECS[initialTier],
  debugEnabled: initialFlags.debugEnabled,
  forcedByQuery: initialFlags.forcedTier !== null,
  reducedMotion: initialReducedMotion,
  gpuRenderer: 'unprobed',
};

let currentTelemetry: TelemetryStats = {
  fps: 60,
  frameTimeMs: 16.6,
  drawCalls: 0,
  triangles: 0,
  dpr: 1,
  geometries: 0,
  textures: 0,
};

const qualityListeners = new Set<() => void>();
const telemetryListeners = new Set<() => void>();

function emitQuality(): void {
  for (const listener of qualityListeners) listener();
}

function emitTelemetry(): void {
  for (const listener of telemetryListeners) listener();
}

if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  mq.addEventListener('change', (event: MediaQueryListEvent) => {
    currentSnapshot = {
      ...currentSnapshot,
      reducedMotion: event.matches,
    };
    emitQuality();
  });
}

export function getQualitySnapshot(): QualitySnapshot {
  return currentSnapshot;
}

export function subscribeQuality(listener: () => void): () => void {
  qualityListeners.add(listener);
  return () => {
    qualityListeners.delete(listener);
  };
}

export function getTelemetrySnapshot(): TelemetryStats {
  return currentTelemetry;
}

export function subscribeTelemetry(listener: () => void): () => void {
  telemetryListeners.add(listener);
  return () => {
    telemetryListeners.delete(listener);
  };
}

export function inspectWebGLRenderer(gl: WebGLRenderingContext | WebGL2RenderingContext): void {
  const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
  let rendererName = 'webgl2';
  if (debugExt !== null) {
    const raw: unknown = gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL);
    if (typeof raw === 'string' && raw.length > 0) {
      rendererName = raw;
    }
  }

  let nextTier = currentSnapshot.tier;
  if (!currentSnapshot.forcedByQuery) {
    const lowered = rendererName.toLowerCase();
    if (/swiftshader|llvmpipe|software rasterizer|mali-4|adreno \(tm\) 3/.test(lowered)) {
      nextTier = 'low';
    } else if (/intel\(r\) hd graphics [45]|mali-g5|adreno \(tm\) 5/.test(lowered) && nextTier === 'high') {
      nextTier = 'medium';
    }
  }

  currentSnapshot = {
    ...currentSnapshot,
    tier: nextTier,
    spec: TIER_SPECS[nextTier],
    gpuRenderer: rendererName,
  };
  emitQuality();
}

const DOWNGRADE_WINDOW_MS = 2200;
const LOW_FPS_THRESHOLD = 45;
const COOLDOWN_MS = 2500;
const WARMUP_FRAMES = 3;

let warmupFrames = 0;
let windowAccumMs = 0;
let windowFrames = 0;
let lastDowngradeAtMs = 0;
let lastHudPublishAtMs = 0;

/**
 * Monitor adaptativo de frametime sin asignaciones por frame.
 * Omite los 3 primeros frames de compilacion shader y degrada tier (high -> medium -> low)
 * si FPS < 45 sostenido (> 2 s), respetando siempre overrides manuales ?tier= y reduced-motion.
 */
export function recordRenderStats(
  deltaSeconds: number,
  drawCalls: number,
  triangles: number,
  dpr: number,
  geometries: number,
  textures: number,
): void {
  if (warmupFrames < WARMUP_FRAMES) {
    warmupFrames += 1;
    return;
  }

  const nowMs = performance.now();
  const clampedDeltaMs = Math.min(Math.max(deltaSeconds * 1000, 1), 250);
  windowAccumMs += clampedDeltaMs;
  windowFrames += 1;

  if (currentSnapshot.debugEnabled && nowMs - lastHudPublishAtMs >= 200) {
    const avgMs = windowAccumMs / Math.max(windowFrames, 1);
    const fps = Math.round(1000 / Math.max(avgMs, 0.1));
    currentTelemetry = {
      fps,
      frameTimeMs: Number(avgMs.toFixed(1)),
      drawCalls,
      triangles,
      dpr: Number(dpr.toFixed(2)),
      geometries,
      textures,
    };
    lastHudPublishAtMs = nowMs;
    emitTelemetry();
  }

  if (windowAccumMs < DOWNGRADE_WINDOW_MS) return;

  const avgFps = (windowFrames * 1000) / windowAccumMs;
  windowAccumMs = 0;
  windowFrames = 0;

  if (
    currentSnapshot.forcedByQuery ||
    currentSnapshot.reducedMotion ||
    currentSnapshot.tier === 'low' ||
    nowMs - lastDowngradeAtMs < COOLDOWN_MS
  ) {
    return;
  }

  if (avgFps < LOW_FPS_THRESHOLD) {
    const steppedTier: QualityTier = currentSnapshot.tier === 'high' ? 'medium' : 'low';
    lastDowngradeAtMs = nowMs;
    currentSnapshot = {
      ...currentSnapshot,
      tier: steppedTier,
      spec: TIER_SPECS[steppedTier],
    };
    emitQuality();
  }
}
