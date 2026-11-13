import type { PavilionLayout, RoomId } from '../scene/galleryLayout.ts';
import { resolveScrollStateFromProgress } from '../scene/galleryLayout.ts';

export interface ScrollFrameState {
  progress: number;
  velocity: number;
  scrollEnergy: number;
  activeRoomId: RoomId;
  activeBaySlug: string | null;
  dollyTargetSlug: string | null;
  dollyBlend: number;
}

export interface ScrollLocationSnapshot {
  readonly activeRoomId: RoomId;
  readonly activeBaySlug: string | null;
}

const frameState: ScrollFrameState = {
  progress: 0,
  velocity: 0,
  scrollEnergy: 0,
  activeRoomId: 'I',
  activeBaySlug: null,
  dollyTargetSlug: null,
  dollyBlend: 0,
};

let locationSnapshot: ScrollLocationSnapshot = {
  activeRoomId: 'I',
  activeBaySlug: null,
};

const locationListeners = new Set<() => void>();

function emitLocationChange(): void {
  for (const listener of locationListeners) {
    listener();
  }
}

export function getScrollFrameState(): Readonly<ScrollFrameState> {
  return frameState;
}

export function getScrollLocationSnapshot(): ScrollLocationSnapshot {
  return locationSnapshot;
}

export function subscribeScrollLocation(listener: () => void): () => void {
  locationListeners.add(listener);
  return () => {
    locationListeners.delete(listener);
  };
}

export function updateScrollFrame(
  layout: PavilionLayout,
  progress: number,
  velocity: number,
  reducedMotion: boolean,
  baseSunElevationDeg: number,
): void {
  const clamped = progress <= 0 ? 0 : progress >= 1 ? 1 : progress;
  frameState.progress = clamped;
  frameState.velocity = reducedMotion ? 0 : velocity;

  const targetEnergy = reducedMotion ? 0 : Math.min(Math.abs(velocity) / 1400, 1);
  frameState.scrollEnergy += (targetEnergy - frameState.scrollEnergy) * 0.25;

  const resolved = resolveScrollStateFromProgress(layout, clamped, baseSunElevationDeg);
  frameState.activeRoomId = resolved.activeRoomId;
  frameState.activeBaySlug = resolved.activeBaySlug;

  if (
    locationSnapshot.activeRoomId !== resolved.activeRoomId ||
    locationSnapshot.activeBaySlug !== resolved.activeBaySlug
  ) {
    locationSnapshot = {
      activeRoomId: resolved.activeRoomId,
      activeBaySlug: resolved.activeBaySlug,
    };
    emitLocationChange();
  }
}

export function setDollyState(targetSlug: string | null, blend: number): void {
  const clamped = blend <= 0 ? 0 : blend >= 1 ? 1 : blend;
  frameState.dollyTargetSlug = clamped <= 0 ? null : targetSlug;
  frameState.dollyBlend = clamped;
}

export function computeTargetScrollTopPx(targetProgress: number): number {
  if (typeof document === 'undefined' || typeof window === 'undefined') return 0;
  const maxScroll = Math.max(
    document.documentElement.scrollHeight - window.innerHeight,
    0,
  );
  const clamped = targetProgress <= 0 ? 0 : targetProgress >= 1 ? 1 : targetProgress;
  return Math.round(maxScroll * clamped);
}
