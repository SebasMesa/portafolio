export type QualityTier = 'high' | 'medium' | 'low';

export type FboFormat = 'RAYMARCH-3D' | 'image-fallback';

export interface TierSpec {
  readonly tier: QualityTier;
  readonly maxDpr: number;
  readonly enableWebGL: boolean;
  readonly maxSteps: number;
  readonly targetFps: number;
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
  readonly isMobileViewport: boolean;
  readonly gpuRenderer: string;
}

export interface TelemetryStats {
  readonly fps: number;
  readonly frameTimeMs: number;
  readonly dpr: number;
  readonly fboFormat: FboFormat;
  readonly webglActive: boolean;
}

interface NavigatorWithHints extends Navigator {
  readonly deviceMemory?: number;
  readonly connection?: {
    readonly saveData?: boolean;
  };
}

interface UrlQualityFlags {
  readonly forcedTier: QualityTier | null;
  readonly debugEnabled: boolean;
  readonly noIntro: boolean;
}

function buildTierSpec(tier: QualityTier, isMobileViewport: boolean): TierSpec {
  if (tier === 'high') {
    return {
      tier: 'high',
      maxDpr: 1.25,
      enableWebGL: true,
      maxSteps: 80,
      targetFps: 60,
      enableAO: true,
      enableIridescence: true,
    };
  }
  if (tier === 'medium') {
    return {
      tier: 'medium',
      maxDpr: 1.0,
      enableWebGL: true,
      maxSteps: 72,
      targetFps: isMobileViewport ? 30 : 60,
      enableAO: false,
      enableIridescence: true,
    };
  }
  return {
    tier: 'low',
    maxDpr: 1.0,
    enableWebGL: false,
    maxSteps: 0,
    targetFps: 0,
    enableAO: false,
    enableIridescence: false,
  };
}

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

function detectIsMobileLike(): boolean {
  if (typeof window === 'undefined') return false;
  const narrow = window.innerWidth < 900;
  const coarse =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  return narrow || coarse;
}

export interface HardwareProbeInput {
  readonly reducedMotion: boolean;
  readonly saveData: boolean;
  readonly deviceMemory?: number | undefined;
  readonly hardwareConcurrency?: number | undefined;
  readonly isMobileLike: boolean;
}

/**
 * Regla de calidad v2:
 * - low: saveData, <= 2 GB RAM, <= 2 núcleos, prefers-reduced-motion o sin WebGL2.
 * - high: escritorio con puntero fino (>= 900 px y !coarse) y >= 8 núcleos.
 * - medium: otros computadores y celulares capaces (cap máximo para pointer:coarse o < 900 px).
 */
export function resolveHardwareTier(input: HardwareProbeInput): QualityTier {
  if (input.reducedMotion || input.saveData) return 'low';
  if (input.deviceMemory !== undefined && input.deviceMemory <= 2) return 'low';
  if (input.hardwareConcurrency !== undefined && input.hardwareConcurrency <= 2) return 'low';
  if (input.isMobileLike) return 'medium';
  if (input.hardwareConcurrency !== undefined && input.hardwareConcurrency >= 8) return 'high';
  return 'medium';
}

function detectClientHardwareTier(reducedMotion: boolean, isMobileLike: boolean): QualityTier {
  if (typeof navigator === 'undefined') return 'medium';
  const nav = navigator as NavigatorWithHints;
  return resolveHardwareTier({
    reducedMotion,
    saveData: nav.connection?.saveData === true,
    deviceMemory: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    isMobileLike,
  });
}

/**
 * Instantánea fija de servidor (SSR e hidratación inicial idéntica sin warnings):
 * `medium`, sin movimiento reducido, sin lecturas de `window`.
 */
const SERVER_QUALITY_SNAPSHOT: QualitySnapshot = {
  tier: 'medium',
  spec: buildTierSpec('medium', false),
  debugEnabled: false,
  noIntro: false,
  forcedByQuery: false,
  reducedMotion: false,
  isMobileViewport: false,
  gpuRenderer: 'unprobed',
};

let currentSnapshot: QualitySnapshot = SERVER_QUALITY_SNAPSHOT;
let clientSynced = false;

let currentTelemetry: TelemetryStats = {
  fps: 60,
  frameTimeMs: 16.6,
  dpr: 1,
  fboFormat: 'image-fallback',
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

/**
 * Sincroniza la calidad real del dispositivo tras montar/hidratar en el navegador.
 * Nunca se ejecuta durante el primer render para evitar desajustes de hidratación SSR.
 */
export function syncClientQuality(): () => void {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const applyFromEnvironment = () => {
    const flags = parseUrlQualityFlags(window.location.search);
    const reducedMotion = readReducedMotionPreference();
    const isMobileLike = detectIsMobileLike();
    const detected = flags.forcedTier ?? detectClientHardwareTier(reducedMotion, isMobileLike);

    // En la misma sesión, si ya degradamos por rendimiento, nunca volvemos a subir
    const order: Record<QualityTier, number> = { low: 0, medium: 1, high: 2 };
    const nextTier: QualityTier =
      flags.forcedTier !== null
        ? flags.forcedTier
        : clientSynced && order[detected] > order[currentSnapshot.tier]
          ? currentSnapshot.tier
          : detected;

    clientSynced = true;
    currentSnapshot = {
      ...currentSnapshot,
      tier: nextTier,
      spec: buildTierSpec(nextTier, isMobileLike),
      debugEnabled: flags.debugEnabled,
      noIntro: flags.noIntro,
      forcedByQuery: flags.forcedTier !== null,
      reducedMotion,
      isMobileViewport: isMobileLike,
    };
    emitQuality();
  };

  applyFromEnvironment();

  const mqReduce =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
  const mqCoarse =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(pointer: coarse)')
      : null;

  const onChange = () => {
    applyFromEnvironment();
  };

  mqReduce?.addEventListener('change', onChange);
  mqCoarse?.addEventListener('change', onChange);
  window.addEventListener('resize', onChange, { passive: true });

  return () => {
    mqReduce?.removeEventListener('change', onChange);
    mqCoarse?.removeEventListener('change', onChange);
    window.removeEventListener('resize', onChange);
  };
}

export function getQualitySnapshot(): QualitySnapshot {
  return currentSnapshot;
}

export function getServerQualitySnapshot(): QualitySnapshot {
  return SERVER_QUALITY_SNAPSHOT;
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

export function getServerTelemetrySnapshot(): TelemetryStats {
  return {
    fps: 0,
    frameTimeMs: 0,
    dpr: 1,
    fboFormat: 'image-fallback',
    webglActive: false,
  };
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
    } else if (
      /intel\(r\) hd graphics [45]|mali-g5|adreno \(tm\) 5/.test(lowered) &&
      nextTier === 'high'
    ) {
      nextTier = 'medium';
    }
  }

  currentSnapshot = {
    ...currentSnapshot,
    tier: nextTier,
    spec: buildTierSpec(nextTier, currentSnapshot.isMobileViewport),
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
    fps: 0,
    frameTimeMs: 0,
    fboFormat: 'image-fallback',
    webglActive: false,
  };
  emitTelemetry();
}

// Regla v2: degrada tras 2 s si baja de 45 FPS (computador) o 24 FPS (celular). No vuelve a subir.
const DOWNGRADE_WINDOW_MS = 2000;
const DESKTOP_DOWNGRADE_FPS = 45;
const MOBILE_DOWNGRADE_FPS = 24;
const COOLDOWN_MS = 4000;
const WARMUP_FRAMES = 4;

let warmupFrames = 0;
let windowAccumMs = 0;
let windowFrames = 0;
let lastDowngradeAtMs = 0;
let lastTelemetryPublishAtMs = 0;

/**
 * Monitor adaptativo de frametime sin asignaciones por frame.
 * Publica FPS reales tanto para DebugHud como para la pieza de cierre ("Medido en tu dispositivo").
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

  const publishInterval = currentSnapshot.debugEnabled ? 200 : 1000;
  if (nowMs - lastTelemetryPublishAtMs >= publishInterval) {
    const avgMs = windowAccumMs / Math.max(windowFrames, 1);
    const fps = Math.round(1000 / Math.max(avgMs, 0.1));
    currentTelemetry = {
      fps,
      frameTimeMs: Number(avgMs.toFixed(1)),
      dpr: Number(dpr.toFixed(2)),
      fboFormat,
      webglActive,
    };
    lastTelemetryPublishAtMs = nowMs;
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

  const threshold = currentSnapshot.isMobileViewport
    ? MOBILE_DOWNGRADE_FPS
    : DESKTOP_DOWNGRADE_FPS;

  if (avgFps < threshold) {
    lastDowngradeAtMs = nowMs;
    const nextTier: QualityTier = currentSnapshot.tier === 'high' ? 'medium' : 'low';
    currentSnapshot = {
      ...currentSnapshot,
      tier: nextTier,
      spec: buildTierSpec(nextTier, currentSnapshot.isMobileViewport),
    };
    emitQuality();
  }
}
