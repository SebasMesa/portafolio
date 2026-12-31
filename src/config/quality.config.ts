export type QualityTier = 'high' | 'medium' | 'low';

export type FboFormat = 'RAYMARCH-3D' | 'css-fallback';

export interface TierSpec {
  readonly tier: QualityTier;
  readonly maxDpr: number;
  readonly enableWebGL: boolean;
  readonly maxSteps: number;
  readonly enableAO: boolean;
  readonly enableIridescence: boolean;
}

export interface QualitySnapshot {
  readonly tier: QualityTier;
  readonly spec: TierSpec;
  readonly debugEnabled: boolean;
  readonly noIntro: boolean;
  readonly forcedByQuery: boolean;
  readonly reducedMotion: boolean;
  readonly gpuRenderer: string;
}

export interface TelemetryStats {
  readonly fps: number;
  readonly frameTimeMs: number;
  readonly dpr: number;
  readonly fboFormat: FboFormat;
  readonly webglActive: boolean;
}

interface NavigatorWithHardwareHints extends Navigator {
  readonly deviceMemory?: number;
}

interface UrlQualityFlags {
  readonly forcedTier: QualityTier | null;
  readonly debugEnabled: boolean;
  readonly noIntro: boolean;
}

const TIER_SPECS: Readonly<Record<QualityTier, TierSpec>> = {
  high: {
    tier: 'high',
    maxDpr: 1.25,
    enableWebGL: true,
    maxSteps: 80,
    enableAO: true,
    enableIridescence: true,
  },
  medium: {
    tier: 'medium',
    maxDpr: 1.0,
    enableWebGL: true,
    maxSteps: 72,
    enableAO: false,
    enableIridescence: true,
  },
  low: {
    tier: 'low',
    maxDpr: 1.0,
    enableWebGL: false,
    maxSteps: 0,
    enableAO: false,
    enableIridescence: false,
  },
};

function isQualityTier(value: string | null): value is QualityTier {
  return value === 'high' || value === 'medium' || value === 'low';
}

export function parseUrlQualityFlags(search: string): UrlQualityFlags {
  const params = new URLSearchParams(search);
  const rawTier = params.get('tier');
  const rawDebug = params.get('debug');
  const rawNoIntro = params.get('no-intro');
  return {
    forcedTier: isQualityTier(rawTier) ? rawTier : null,
    debugEnabled: rawDebug === '1' || rawDebug === 'true',
    noIntro: rawNoIntro === '1' || rawNoIntro === 'true',
  };
}

function readReducedMotionPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function detectInitialTier(reducedMotion: boolean): QualityTier {
  if (reducedMotion) return 'low';
  if (typeof navigator === 'undefined') return 'medium';
  const nav = navigator as NavigatorWithHardwareHints;
  const memory = nav.deviceMemory;
  const cores = nav.hardwareConcurrency;

  if (memory !== undefined && memory <= 2) return 'low';
  if (cores <= 2) return 'low';
  if ((memory !== undefined && memory <= 4) || cores <= 4) return 'medium';
  return 'high';
}

const initialFlags =
  typeof window !== 'undefined'
    ? parseUrlQualityFlags(window.location.search)
    : { forcedTier: null, debugEnabled: false, noIntro: false };

const initialReducedMotion = readReducedMotionPreference();
const initialTier = initialFlags.forcedTier ?? detectInitialTier(initialReducedMotion);

let currentSnapshot: QualitySnapshot = {
  tier: initialTier,
  spec: TIER_SPECS[initialTier],
  debugEnabled: initialFlags.debugEnabled,
  noIntro: initialFlags.noIntro,
  forcedByQuery: initialFlags.forcedTier !== null,
  reducedMotion: initialReducedMotion,
  gpuRenderer: 'unprobed',
};

let currentTelemetry: TelemetryStats = {
  fps: 60,
  frameTimeMs: 16.6,
  dpr: 1,
  fboFormat: 'css-fallback',
  webglActive: false,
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
    const nextTier: QualityTier =
      currentSnapshot.forcedByQuery
        ? currentSnapshot.tier
        : event.matches
          ? 'low'
          : detectInitialTier(false);
    currentSnapshot = {
      ...currentSnapshot,
      tier: nextTier,
      spec: TIER_SPECS[nextTier],
      reducedMotion: event.matches,
    };
    emitQuality();
  });
}

/**
 * Lo que ve el servidor al generar el HTML y lo que usa el navegador en su primera pintura.
 * Fondo CSS (sin WebGL) y sin movimiento reducido: después se ajusta al dispositivo real.
 */
export const SERVER_QUALITY_SNAPSHOT: QualitySnapshot = {
  tier: 'low',
  spec: TIER_SPECS.low,
  debugEnabled: false,
  noIntro: false,
  forcedByQuery: false,
  reducedMotion: false,
  gpuRenderer: 'server',
};

export function getServerQualitySnapshot(): QualitySnapshot {
  return SERVER_QUALITY_SNAPSHOT;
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

export function inspectWebGLRenderer(
  gl: WebGL2RenderingContext,
  fboFormat: FboFormat,
): void {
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
      nextTier = 'medium';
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
  currentTelemetry = {
    ...currentTelemetry,
    fboFormat,
    webglActive: true,
  };
  emitQuality();
  emitTelemetry();
}

export function setFallbackTelemetry(): void {
  currentTelemetry = {
    ...currentTelemetry,
    fboFormat: 'css-fallback',
    webglActive: false,
  };
  emitTelemetry();
}

const DOWNGRADE_WINDOW_MS = 3200;
const MEDIUM_DOWNGRADE_FPS = 26;
const LOW_DOWNGRADE_FPS = 14;
const COOLDOWN_MS = 6000;
const WARMUP_FRAMES = 4;

let warmupFrames = 0;
let windowAccumMs = 0;
let windowFrames = 0;
let lastDowngradeAtMs = 0;
let lastHudPublishAtMs = 0;

/**
 * Monitor adaptativo de frametime sin asignaciones por frame.
 */
export function recordRenderStats(
  deltaSeconds: number,
  dpr: number,
  fboFormat: FboFormat,
  webglActive: boolean,
): void {
  if (typeof document !== 'undefined' && document.hidden) return;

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
      dpr: Number(dpr.toFixed(2)),
      fboFormat,
      webglActive,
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

  if (currentSnapshot.tier === 'high' && avgFps < MEDIUM_DOWNGRADE_FPS) {
    lastDowngradeAtMs = nowMs;
    currentSnapshot = {
      ...currentSnapshot,
      tier: 'medium',
      spec: TIER_SPECS.medium,
    };
    emitQuality();
    return;
  }

  if (currentSnapshot.tier === 'medium' && avgFps < LOW_DOWNGRADE_FPS) {
    lastDowngradeAtMs = nowMs;
    currentSnapshot = {
      ...currentSnapshot,
      tier: 'low',
      spec: TIER_SPECS.low,
    };
    emitQuality();
  }
}
