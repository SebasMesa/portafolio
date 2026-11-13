import { getScrollFrameState } from '../scroll/scrollStore.ts';
import type { AcousticPulseKind, AcousticsEngine } from './AcousticsEngine.ts';

export type { AcousticPulseKind } from './AcousticsEngine.ts';

interface WindowWithAudio extends Window {
  readonly AudioContext?: typeof AudioContext;
  readonly webkitAudioContext?: typeof AudioContext;
}

let engineInstance: AcousticsEngine | null = null;
let enginePromise: Promise<AcousticsEngine> | null = null;
let prewarmedContext: AudioContext | null = null;

function captureGestureAudioContext(): AudioContext | undefined {
  if (prewarmedContext) {
    if (prewarmedContext.state === 'suspended') {
      void prewarmedContext.resume().catch(() => undefined);
    }
    return prewarmedContext;
  }
  if (typeof window === 'undefined') return undefined;
  const audioWin = window as WindowWithAudio;
  const Ctor = audioWin.AudioContext ?? audioWin.webkitAudioContext;
  if (typeof Ctor !== 'function') return undefined;

  prewarmedContext = new Ctor();
  void prewarmedContext.resume().catch(() => undefined);
  return prewarmedContext;
}

async function loadAcousticsEngine(reducedMotion: boolean): Promise<AcousticsEngine> {
  if (engineInstance) return engineInstance;
  if (!enginePromise) {
    enginePromise = import('./AcousticsEngine.ts').then(({ AcousticsEngine: Engine }) => {
      engineInstance ??= new Engine({
        readScrollEnergy: () => getScrollFrameState().scrollEnergy,
        initialReducedMotion: reducedMotion,
        existingContext: prewarmedContext ?? undefined,
      });
      prewarmedContext = null;
      return engineInstance;
    });
  }
  return enginePromise;
}

/**
 * Conmuta la acustica procedural bajo gesto explicito del usuario.
 * Captura la activacion de AudioContext en el tick sincrono del clic y difiere la descarga
 * de AcousticsEngine.ts unicamente al primer clic positivo.
 */
export async function toggleAcousticsAudio(
  wantEnabled: boolean,
  reducedMotion: boolean,
): Promise<boolean> {
  if (reducedMotion || (!wantEnabled && !engineInstance)) {
    engineInstance?.setReducedMotion(reducedMotion);
    return false;
  }

  if (wantEnabled && !engineInstance) {
    captureGestureAudioContext();
  }

  const engine = await loadAcousticsEngine(reducedMotion);
  engine.setReducedMotion(reducedMotion);
  return engine.setEnabled(wantEnabled);
}

/**
 * Emite una resonancia ceramica breve unicamente si el visitante activo el paisaje sonoro.
 */
export function emitAcousticPulse(kind: AcousticPulseKind): void {
  engineInstance?.triggerCeramicResonance(kind);
}

export function syncAcousticsReducedMotion(reducedMotion: boolean): void {
  engineInstance?.setReducedMotion(reducedMotion);
}

export function disposeAcousticsBridge(): void {
  if (prewarmedContext) {
    void prewarmedContext.close().catch(() => undefined);
    prewarmedContext = null;
  }
  engineInstance?.dispose();
  engineInstance = null;
  enginePromise = null;
}
