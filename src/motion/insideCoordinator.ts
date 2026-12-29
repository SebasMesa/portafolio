import { setSculptureInside } from './atmosphereStore.ts';

interface PieceEntry {
  readonly id: string;
  readonly getElement: () => HTMLElement | null;
  isInside: boolean;
}

const pieces = new Map<string, PieceEntry>();
let listenersAttached = false;
let rafId = 0;

/**
 * Determina qué pieza registrada está más centrada y visible en el viewport,
 * y sincroniza `FRAME_INPUT.inside` + `sculptureInside` con su cara actual.
 */
export function evaluateCenteredPieceInside(viewportHeightOverride?: number): boolean {
  const vh =
    viewportHeightOverride ??
    (typeof window !== 'undefined' ? Math.max(window.innerHeight, 1) : 0);
  if (vh <= 0) {
    return false;
  }
  const centerY = vh * 0.5;
  let bestEntry: PieceEntry | null = null;
  let bestDistance = Number.POSITIVE_INFINITY;

  for (const entry of pieces.values()) {
    const el = entry.getElement();
    if (el === null) continue;
    const rect = el.getBoundingClientRect();
    // Debe ocupar la banda central de lectura (28%..72% del viewport) para gobernar la escultura
    if (rect.top >= vh * 0.72 || rect.bottom <= vh * 0.28) continue;
    const visibleTop = Math.max(rect.top, 0);
    const visibleBottom = Math.min(rect.bottom, vh);
    const visibleHeight = visibleBottom - visibleTop;
    if (visibleHeight < Math.min(60, rect.height * 0.25)) continue;

    const elCenterY = rect.top + rect.height * 0.5;
    const dist = Math.abs(elCenterY - centerY);
    if (dist < bestDistance) {
      bestDistance = dist;
      bestEntry = entry;
    }
  }

  const shouldShowInside = bestEntry !== null && bestEntry.isInside;
  setSculptureInside(shouldShowInside);
  return shouldShowInside;
}

function scheduleEvaluation(): void {
  if (typeof window === 'undefined' || rafId !== 0) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = 0;
    evaluateCenteredPieceInside();
  });
}

function ensureListeners(): void {
  if (typeof window === 'undefined' || listenersAttached) return;
  listenersAttached = true;
  window.addEventListener('scroll', scheduleEvaluation, { passive: true });
  window.addEventListener('resize', scheduleEvaluation, { passive: true });
}

function maybeDetachListeners(): void {
  if (typeof window === 'undefined' || !listenersAttached || pieces.size > 0) return;
  listenersAttached = false;
  if (rafId !== 0) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
  window.removeEventListener('scroll', scheduleEvaluation);
  window.removeEventListener('resize', scheduleEvaluation);
  setSculptureInside(false);
}

export function registerFlippablePiece(
  id: string,
  getElement: () => HTMLElement | null,
  initialInside: boolean,
): () => void {
  pieces.set(id, { id, getElement, isInside: initialInside });
  ensureListeners();
  evaluateCenteredPieceInside();

  return () => {
    pieces.delete(id);
    if (pieces.size === 0) {
      maybeDetachListeners();
    } else {
      evaluateCenteredPieceInside();
    }
  };
}

export function updateFlippablePieceState(id: string, isInside: boolean): void {
  const entry = pieces.get(id);
  if (entry !== undefined) {
    entry.isInside = isInside;
  }
  evaluateCenteredPieceInside();
}
