import { useEffect, useRef, useState } from 'react';
import { useEasterEggState } from '../../easterEggs/easterEggStore.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import { useAtmosphere } from '../../motion/atmosphereStore.ts';
import { registerCursorTickCallback } from '../../motion/scrollRuntime.ts';
import { expDecay } from '../../webgl/opticalMath.ts';
import {
  resolveCursorTarget,
  resolveRingTargetScale,
  type CursorState,
} from './cursorMath.ts';
import styles from './OpticalCursor.module.css';

interface OpticalCursorProps {
  readonly disabled: boolean;
}

type LabelKind = 'open' | 'interact' | 'visit' | 'copy';

interface CursorRuntime {
  rawX: number;
  rawY: number;
  ringX: number;
  ringY: number;
  ringScale: number;
  targetScale: number;
  pillX: number;
  pillY: number;
  initialized: boolean;
  active: boolean;
  pressed: boolean;
  state: CursorState;
  labelKind: LabelKind | null;
}

const ACTION_GLYPHS: Readonly<Record<LabelKind, string>> = {
  open: '→',
  interact: '↓',
  visit: '↗',
  copy: '⌘',
};

/**
 * Cursor editorial minimalista sin re-renders por frame ni lecturas DOM geométricas en el ticker:
 * - Punto central directo (0 ms de retardo, mix-blend-mode: difference)
 * - Anillo exterior interpolado por GPU con escala exponencial independiente del framerate
 * - Cápsula contextual únicamente en elementos marcados con [data-cursor]
 * - Limpieza automática en scroll, apertura de modales, pérdida de foco o cambio de pestaña
 */
export function OpticalCursor({ disabled }: OpticalCursorProps) {
  const { dict } = useI18n();
  const { activeWorkSlug } = useAtmosphere();
  const { terminalOpen } = useEasterEggState();

  const [finePointer, setFinePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });

  const coreRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const pillTextRef = useRef<HTMLSpanElement | null>(null);
  const pillGlyphRef = useRef<HTMLSpanElement | null>(null);
  const dictRef = useRef(dict);

  const simRef = useRef<CursorRuntime>({
    rawX: -120,
    rawY: -120,
    ringX: -120,
    ringY: -120,
    ringScale: 1,
    targetScale: 1,
    pillX: -120,
    pillY: -120,
    initialized: false,
    active: false,
    pressed: false,
    state: 'default',
    labelKind: null,
  });

  useEffect(() => {
    dictRef.current = dict;
    const kind = simRef.current.labelKind;
    if (kind !== null && pillTextRef.current !== null && pillGlyphRef.current !== null) {
      pillTextRef.current.textContent = dict.cursor[kind];
      pillGlyphRef.current.textContent = ACTION_GLYPHS[kind];
    }
  }, [dict]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const onChange = (event: MediaQueryListEvent) => {
      setFinePointer(event.matches);
    };
    mq.addEventListener('change', onChange);
    return () => {
      mq.removeEventListener('change', onChange);
    };
  }, []);

  useEffect(() => {
    if (disabled || !finePointer) {
      delete document.documentElement.dataset.customCursor;
      registerCursorTickCallback(null);
      return;
    }

    const syncVisibilityAndDom = () => {
      const sim = simRef.current;
      const showCustom = sim.active && sim.state !== 'text';
      const coreEl = coreRef.current;
      const ringEl = ringRef.current;
      const pillEl = pillRef.current;

      if (showCustom) {
        document.documentElement.dataset.customCursor = 'active';
      } else {
        delete document.documentElement.dataset.customCursor;
      }

      if (coreEl !== null) {
        coreEl.style.opacity = showCustom ? '1' : '0';
      }
      if (ringEl !== null) {
        ringEl.style.opacity = showCustom ? '1' : '0';
        ringEl.dataset.state = sim.state;
      }
      if (pillEl !== null) {
        const showPill = showCustom && sim.state === 'pill' && sim.labelKind !== null;
        pillEl.style.opacity = showPill ? '1' : '0';
      }
    };

    const applyTarget = (element: Element | null) => {
      const sim = simRef.current;
      const resolved = resolveCursorTarget(element);
      const nextScale = resolveRingTargetScale(resolved.state, sim.pressed);

      const changed =
        resolved.state !== sim.state ||
        resolved.labelKind !== sim.labelKind ||
        nextScale !== sim.targetScale;

      if (!changed) return;

      if (resolved.state === 'pill' && sim.state !== 'pill') {
        sim.pillX = sim.rawX;
        sim.pillY = sim.rawY;
        if (pillRef.current !== null) {
          pillRef.current.style.transform = `translate3d(${sim.pillX.toFixed(2)}px, ${sim.pillY.toFixed(2)}px, 0)`;
        }
      }

      sim.state = resolved.state;
      sim.labelKind = resolved.labelKind;
      sim.targetScale = nextScale;

      if (resolved.labelKind !== null && pillTextRef.current !== null && pillGlyphRef.current !== null) {
        pillTextRef.current.textContent = dictRef.current.cursor[resolved.labelKind];
        pillGlyphRef.current.textContent = ACTION_GLYPHS[resolved.labelKind];
      }

      syncVisibilityAndDom();
    };

    const resetHidden = () => {
      const sim = simRef.current;
      sim.active = false;
      sim.pressed = false;
      sim.state = 'default';
      sim.labelKind = null;
      sim.targetScale = 1;
      syncVisibilityAndDom();
    };

    let scrollRaf = 0;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const sim = simRef.current;
      const x = event.clientX;
      const y = event.clientY;
      sim.rawX = x;
      sim.rawY = y;

      if (!sim.initialized) {
        sim.ringX = x;
        sim.ringY = y;
        sim.pillX = x;
        sim.pillY = y;
        sim.initialized = true;
      }

      const wasInactive = !sim.active;
      sim.active = true;

      if (coreRef.current !== null) {
        coreRef.current.style.transform = `translate3d(${String(Math.round(x))}px, ${String(Math.round(y))}px, 0)`;
      }

      const targetEl = event.target instanceof Element ? event.target : null;
      applyTarget(targetEl);
      if (wasInactive) {
        syncVisibilityAndDom();
      }
    };

    const handleDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      const sim = simRef.current;
      sim.pressed = true;
      sim.targetScale = resolveRingTargetScale(sim.state, true);
    };

    const handleUp = () => {
      const sim = simRef.current;
      if (!sim.pressed) return;
      sim.pressed = false;
      sim.targetScale = resolveRingTargetScale(sim.state, false);
    };

    const handleScroll = () => {
      const sim = simRef.current;
      if (!sim.active || scrollRaf !== 0) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        if (!sim.active) return;
        applyTarget(document.elementFromPoint(sim.rawX, sim.rawY));
      });
    };

    const handleVisibility = () => {
      if (document.hidden) resetHidden();
    };

    registerCursorTickCallback((_elapsedSec, dtSec) => {
      const sim = simRef.current;
      if (!sim.initialized || !sim.active) return;

      const nextRingX = expDecay(sim.ringX, sim.rawX, 15.5, dtSec);
      const nextRingY = expDecay(sim.ringY, sim.rawY, 15.5, dtSec);
      const nextScale = expDecay(sim.ringScale, sim.targetScale, 18.0, dtSec);
      const nextPillX = expDecay(sim.pillX, sim.rawX, 20.0, dtSec);
      const nextPillY = expDecay(sim.pillY, sim.rawY, 20.0, dtSec);

      const ringMoved =
        Math.abs(nextRingX - sim.ringX) > 0.04 ||
        Math.abs(nextRingY - sim.ringY) > 0.04 ||
        Math.abs(nextScale - sim.ringScale) > 0.002;

      sim.ringX = nextRingX;
      sim.ringY = nextRingY;
      sim.ringScale = nextScale;

      if (ringMoved && ringRef.current !== null) {
        ringRef.current.style.transform = `translate3d(${sim.ringX.toFixed(2)}px, ${sim.ringY.toFixed(2)}px, 0) scale(${sim.ringScale.toFixed(3)})`;
      }

      const pillMoved =
        Math.abs(nextPillX - sim.pillX) > 0.04 || Math.abs(nextPillY - sim.pillY) > 0.04;
      sim.pillX = nextPillX;
      sim.pillY = nextPillY;

      if (pillMoved && sim.state === 'pill' && pillRef.current !== null) {
        pillRef.current.style.transform = `translate3d(${sim.pillX.toFixed(2)}px, ${sim.pillY.toFixed(2)}px, 0)`;
      }
    });

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    window.addEventListener('pointercancel', handleUp, { passive: true });
    window.addEventListener('blur', resetHidden);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('pointerleave', resetHidden);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      registerCursorTickCallback(null);
      if (scrollRaf !== 0) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      window.removeEventListener('blur', resetHidden);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('pointerleave', resetHidden);
      document.removeEventListener('visibilitychange', handleVisibility);
      delete document.documentElement.dataset.customCursor;
    };
  }, [disabled, finePointer]);

  // Reinicia estado contextual al abrir/cerrar el portal o consola oculta
  useEffect(() => {
    if (disabled || !finePointer) return;
    const clearPill = () => {
      const sim = simRef.current;
      sim.pressed = false;
      sim.state = 'default';
      sim.labelKind = null;
      sim.targetScale = 1;
      if (ringRef.current !== null) ringRef.current.dataset.state = 'default';
      if (pillRef.current !== null) pillRef.current.style.opacity = '0';
    };
    clearPill();
    const rafId = window.requestAnimationFrame(clearPill);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [activeWorkSlug, terminalOpen, disabled, finePointer]);

  if (disabled || !finePointer) return null;

  return (
    <>
      <div ref={ringRef} aria-hidden="true" className={styles.ringLayer} data-state="default" />
      <div ref={coreRef} aria-hidden="true" className={styles.coreLayer}>
        <span className={styles.coreDot} />
      </div>
      <div ref={pillRef} aria-hidden="true" className={styles.pillLayer}>
        <span className={styles.pillBox}>
          <span ref={pillTextRef} />
          <span ref={pillGlyphRef} className={styles.glyph} />
        </span>
      </div>
    </>
  );
}
