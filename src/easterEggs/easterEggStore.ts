import { useSyncExternalStore } from 'react';
import type { Locale } from '../i18n/types.ts';
import { FRAME_INPUT } from '../motion/atmosphereStore.ts';

export type EasterEggId = 'overdrive' | 'terminal' | 'pulse' | 'copy-streak';

export const TOTAL_EASTER_EGGS = 4;

const STORAGE_KEY = 'sm.easter.discovered.v1';
const VALID_IDS: ReadonlySet<string> = new Set<EasterEggId>([
  'overdrive',
  'terminal',
  'pulse',
  'copy-streak',
]);

export interface EasterToast {
  readonly id: number;
  readonly message: string;
}

export interface EasterEggState {
  readonly overdrive: boolean;
  readonly wireframe: boolean;
  readonly terminalOpen: boolean;
  readonly discovered: readonly EasterEggId[];
  readonly toast: EasterToast | null;
}

function readPersistedDiscovered(): readonly EasterEggId[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const unique: EasterEggId[] = [];
    for (const item of parsed) {
      if (typeof item === 'string' && VALID_IDS.has(item)) {
        const typed = item as EasterEggId;
        if (!unique.includes(typed)) unique.push(typed);
      }
    }
    return unique;
  } catch {
    return [];
  }
}

function writePersistedDiscovered(ids: readonly EasterEggId[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // sessionStorage unavailable
  }
}

const SERVER_EASTER_STATE: EasterEggState = {
  overdrive: false,
  wireframe: false,
  terminalOpen: false,
  discovered: [],
  toast: null,
};

let state: EasterEggState = { ...SERVER_EASTER_STATE };

let toastSeq = 0;
let consoleGreeted = false;
const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

function syncShaderFlags(next: EasterEggState): void {
  FRAME_INPUT.easterOverdrive = next.overdrive ? 1 : 0;
  FRAME_INPUT.easterWireframe = next.wireframe ? 1 : 0;
}

function withDiscovery(
  current: readonly EasterEggId[],
  id: EasterEggId,
): readonly EasterEggId[] {
  if (current.includes(id)) return current;
  const updated = [...current, id];
  writePersistedDiscovered(updated);
  return updated;
}

function pushToast(message: string): EasterToast {
  toastSeq += 1;
  return { id: toastSeq, message };
}

export function getEasterEggState(): EasterEggState {
  return state;
}

export function subscribeEasterEggs(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getServerEasterEggState(): EasterEggState {
  return SERVER_EASTER_STATE;
}

export function hydrateEasterEggsFromSession(): void {
  const discovered = readPersistedDiscovered();
  if (discovered.length === 0) return;
  state = {
    ...state,
    discovered,
  };
  emit();
}

export function useEasterEggState(): EasterEggState {
  return useSyncExternalStore(
    subscribeEasterEggs,
    getEasterEggState,
    getServerEasterEggState,
  );
}

export function toggleOverdrive(locale: Locale): boolean {
  const nextOverdrive = !state.overdrive;
  const nextDiscovered = withDiscovery(state.discovered, 'overdrive');
  const count = nextDiscovered.length;
  const msg = nextOverdrive
    ? locale === 'es'
      ? `Modo Prisma 3D activado (${String(count)}/${String(TOTAL_EASTER_EGGS)})`
      : `3D Prism Overdrive enabled (${String(count)}/${String(TOTAL_EASTER_EGGS)})`
    : locale === 'es'
      ? 'Modo Prisma 3D desactivado'
      : '3D Prism Overdrive disabled';

  state = {
    ...state,
    overdrive: nextOverdrive,
    discovered: nextDiscovered,
    toast: pushToast(msg),
  };
  syncShaderFlags(state);
  emit();
  return nextOverdrive;
}

export function toggleWireframe(locale: Locale, forcedValue?: boolean): boolean {
  const nextWireframe = forcedValue ?? !state.wireframe;
  const nextDiscovered = withDiscovery(state.discovered, 'terminal');
  const msg = nextWireframe
    ? locale === 'es'
      ? 'Malla topográfica 3D activada'
      : '3D wireframe contour enabled'
    : locale === 'es'
      ? 'Malla topográfica 3D desactivada'
      : '3D wireframe contour disabled';

  state = {
    ...state,
    wireframe: nextWireframe,
    discovered: nextDiscovered,
    toast: pushToast(msg),
  };
  syncShaderFlags(state);
  emit();
  return nextWireframe;
}

export function openTerminal(locale: Locale, enableWireframe = false): void {
  const nextDiscovered = withDiscovery(state.discovered, 'terminal');
  const nextWireframe = enableWireframe ? true : state.wireframe;
  const count = nextDiscovered.length;
  const msg =
    locale === 'es'
      ? `Consola oculta desbloqueada (${String(count)}/${String(TOTAL_EASTER_EGGS)})`
      : `Hidden console unlocked (${String(count)}/${String(TOTAL_EASTER_EGGS)})`;

  state = {
    ...state,
    wireframe: nextWireframe,
    terminalOpen: true,
    discovered: nextDiscovered,
    toast: pushToast(msg),
  };
  syncShaderFlags(state);
  emit();
}

export function closeTerminal(): void {
  if (!state.terminalOpen) return;
  state = {
    ...state,
    terminalOpen: false,
  };
  emit();
}

export function triggerGravityPulse(locale: Locale, silent = false): void {
  FRAME_INPUT.easterPulse = 1.0;
  const nextDiscovered = withDiscovery(state.discovered, 'pulse');
  const count = nextDiscovered.length;
  const nextToast = silent
    ? state.toast
    : pushToast(
        locale === 'es'
          ? `Pulso gravitacional 3D (${String(count)}/${String(TOTAL_EASTER_EGGS)})`
          : `3D gravity pulse (${String(count)}/${String(TOTAL_EASTER_EGGS)})`,
      );

  state = {
    ...state,
    discovered: nextDiscovered,
    toast: nextToast,
  };
  emit();
}

export function recordCopyStreak(locale: Locale): void {
  FRAME_INPUT.easterPulse = 1.0;
  const nextDiscovered = withDiscovery(state.discovered, 'copy-streak');
  const count = nextDiscovered.length;
  const msg =
    locale === 'es'
      ? `Correo listo: racha secreta (${String(count)}/${String(TOTAL_EASTER_EGGS)})`
      : `Email ready: secret streak (${String(count)}/${String(TOTAL_EASTER_EGGS)})`;

  state = {
    ...state,
    discovered: nextDiscovered,
    toast: pushToast(msg),
  };
  emit();
}

export function dismissToast(): void {
  if (state.toast === null) return;
  state = {
    ...state,
    toast: null,
  };
  emit();
}

export function resetEasterEggs(locale: Locale, keepTerminalOpen = false): void {
  FRAME_INPUT.easterPulse = 0;
  writePersistedDiscovered([]);
  state = {
    overdrive: false,
    wireframe: false,
    terminalOpen: keepTerminalOpen,
    discovered: [],
    toast: pushToast(
      locale === 'es' ? 'Efectos ocultos reiniciados' : 'Hidden modes reset',
    ),
  };
  syncShaderFlags(state);
  emit();
}

export function initConsoleGreeting(): void {
  if (consoleGreeted || typeof window === 'undefined') return;
  consoleGreeted = true;
  console.info(
    '%c SM // Sebastian Mesa %c React 19 · WebGL2 GLSL 300 ES · Medellín\n%cTip: escribe "sudo" en la página o toca 5 veces el título.',
    'background:#4FFFB0;color:#07080A;font-weight:700;padding:3px 8px;border-radius:4px 0 0 4px;',
    'background:#101216;color:#F4F4F0;padding:3px 8px;border-radius:0 4px 4px 0;',
    'color:#989DA8;font-size:11px;',
  );
}
