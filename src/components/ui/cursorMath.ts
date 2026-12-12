export type CursorState = 'default' | 'pointer' | 'text' | 'pill';

export interface ResolvedCursorTarget {
  readonly state: CursorState;
  readonly labelKind: 'open' | 'interact' | 'visit' | 'copy' | null;
}

function isLabelKind(value: string | null): value is 'open' | 'interact' | 'visit' | 'copy' {
  return value === 'open' || value === 'interact' || value === 'visit' || value === 'copy';
}

/**
 * Determina el estado visual del cursor desde el nodo bajo el puntero
 * sin lecturas geométricas costosas ni reflujos de layout.
 */
export function resolveCursorTarget(element: Element | null): ResolvedCursorTarget {
  if (element === null) {
    return { state: 'default', labelKind: null };
  }

  if (element.closest('input, textarea, select, [contenteditable="true"]') !== null) {
    return { state: 'text', labelKind: null };
  }

  const explicit = element.closest('[data-cursor]');
  if (explicit !== null) {
    const attr = explicit.getAttribute('data-cursor');
    if (isLabelKind(attr)) {
      return { state: 'pill', labelKind: attr };
    }
  }

  if (element.closest('a, button, [role="button"], [role="tab"]') !== null) {
    return { state: 'pointer', labelKind: null };
  }

  return { state: 'default', labelKind: null };
}

/**
 * Calcula la escala objetivo del anillo exterior según estado y pulsación.
 */
export function resolveRingTargetScale(state: CursorState, pressed: boolean): number {
  if (state === 'text') return 0.5;
  const base = state === 'pointer' ? 1.55 : state === 'pill' ? 0.72 : 1.0;
  return pressed ? base * 0.78 : base;
}
