import { useSyncExternalStore } from 'react';
import type { OpticalMoodId, Polarity } from '../config/theme.config.ts';

export interface AtmosphereState {
  readonly activeSectionId: string;
  readonly polarity: Polarity;
  readonly baseMood: OpticalMoodId;
  readonly hoverMoodOverride: OpticalMoodId | null;
  readonly activeWorkSlug: string | null;
  readonly introComplete: boolean;
  readonly sculptureInside: boolean;
  readonly indexOpen: boolean;
}

export interface MutableFrameInput {
  scrollY: number;
  scrollProgress: number;
  scrollVelocity: number;
  pointerX: number;
  pointerY: number;
  pointerVx: number;
  pointerVy: number;
  pointerActive: boolean;
  inside: number;
  easterOverdrive: number;
  easterWireframe: number;
  easterPulse: number;
}

/**
 * Estado mutable de alta frecuencia leído directamente por el motor WebGL2
 * sin disparar re-renders en React.
 */
export const FRAME_INPUT: MutableFrameInput = {
  scrollY: 0,
  scrollProgress: 0,
  scrollVelocity: 0,
  pointerX: 0.5,
  pointerY: 0.5,
  pointerVx: 0,
  pointerVy: 0,
  pointerActive: false,
  inside: 0,
  easterOverdrive: 0,
  easterWireframe: 0,
  easterPulse: 0,
};

const SERVER_SNAPSHOT: AtmosphereState = {
  activeSectionId: 'hero',
  polarity: 'paper',
  baseMood: 'mineral',
  hoverMoodOverride: null,
  activeWorkSlug: null,
  introComplete: true,
  sculptureInside: false,
  indexOpen: false,
};

let state: AtmosphereState = { ...SERVER_SNAPSHOT };

const listeners = new Set<() => void>();

function emit(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function getAtmosphereState(): AtmosphereState {
  return state;
}

export function getServerAtmosphereState(): AtmosphereState {
  return SERVER_SNAPSHOT;
}

export function getEffectiveOpticalMood(): OpticalMoodId {
  return state.hoverMoodOverride ?? state.baseMood;
}

export function subscribeAtmosphere(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useAtmosphere(): AtmosphereState {
  return useSyncExternalStore(
    subscribeAtmosphere,
    getAtmosphereState,
    getServerAtmosphereState,
  );
}

export function setActiveChapter(
  sectionId: string,
  polarity: Polarity,
  mood: OpticalMoodId,
): void {
  if (
    state.activeSectionId === sectionId &&
    state.polarity === polarity &&
    state.baseMood === mood
  ) {
    return;
  }
  state = {
    ...state,
    activeSectionId: sectionId,
    polarity,
    baseMood: mood,
  };
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-polarity', polarity);
  }
  emit();
}

export function setHoverMoodOverride(mood: OpticalMoodId | null): void {
  if (state.hoverMoodOverride === mood) return;
  state = {
    ...state,
    hoverMoodOverride: mood,
  };
  emit();
}

export function setActiveWorkSlug(slug: string | null): void {
  if (state.activeWorkSlug === slug) return;
  state = {
    ...state,
    activeWorkSlug: slug,
  };
  emit();
}

export function markIntroComplete(): void {
  if (state.introComplete) return;
  state = {
    ...state,
    introComplete: true,
  };
  emit();
}

export function setSculptureInside(isInside: boolean): void {
  FRAME_INPUT.inside = isInside ? 1 : 0;
  if (state.sculptureInside === isInside) return;
  state = {
    ...state,
    sculptureInside: isInside,
  };
  emit();
}

export function setIndexOpen(isOpen: boolean): void {
  if (state.indexOpen === isOpen) return;
  state = {
    ...state,
    indexOpen: isOpen,
  };
  emit();
}
