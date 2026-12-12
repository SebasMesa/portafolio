import { useCallback, useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/useI18n.ts';
import { useAtmosphere } from '../../motion/atmosphereStore.ts';
import { registerCursorTickCallback } from '../../motion/scrollRuntime.ts';
import { computeJellyMetrics, computeMagneticPull } from './cursorMath.ts';
import styles from './OpticalCursor.module.css';

type CursorLabelKind = 'open' | 'interact' | 'visit' | 'copy';
type CursorMode = 'idle' | 'interactive' | 'lens' | 'repel' | 'labeled' | 'text';

interface OpticalCursorProps {
  readonly disabled: boolean;
}

interface ResolvedTarget {
  readonly mode: CursorMode;
  readonly labelKind: CursorLabelKind | null;
  readonly magnetEl: Element | null;
}

interface CursorSimState {
  rawX: number;
  rawY: number;
  haloX: number;
  haloY: number;
  prevHaloX: number;
  prevHaloY: number;
  angleDeg: number;
  initialized: boolean;
  active: boolean;
  mode: CursorMode;
  magnetEl: Element | null;
}

const ACTION_GLYPHS: Readonly<Record<CursorLabelKind, string>> = {
  open: '→',
  interact: '↓',
  visit: '↗',
  copy: '⌘',
};

function isLabelKind(value: string | null): value is CursorLabelKind {
  return value === 'open' || value === 'interact' || value === 'visit' || value === 'copy';
}

function resolveCursorTarget(element: Element | null): ResolvedTarget {
  if (element === null) {
    return { mode: 'idle', labelKind: null, magnetEl: null };
  }

  if (element.closest('input, textarea, select, [contenteditable="true"]') !== null) {
    return { mode: 'text', labelKind: null, magnetEl: null };
  }

  const explicit = element.closest('[data-cursor]');
  if (explicit !== null) {
    const attr = explicit.getAttribute('data-cursor');
    if (attr === 'repel') {
      return { mode: 'repel', labelKind: null, magnetEl: null };
    }
    if (attr === 'lens') {
      return { mode: 'lens', labelKind: null, magnetEl: null };
    }
    if (isLabelKind(attr)) {
      return { mode: 'labeled', labelKind: attr, magnetEl: null };
    }
  }

  if (element.closest('[data-hero-name]') !== null) {
    return { mode: 'repel', labelKind: null, magnetEl: null };
  }

  const interactive = element.closest('a, button, [role="button"], [role="tab"]');
  if (interactive !== null) {
    return { mode: 'interactive', labelKind: null, magnetEl: interactive };
  }

  if (element.closest('h1, h2') !== null) {
    return { mode: 'lens', labelKind: null, magnetEl: null };
  }

  return { mode: 'idle', labelKind: null, magnetEl: null };
}

function resolveTargetAtPoint(clientX: number, clientY: number): ResolvedTarget {
  if (typeof document === 'undefined') {
    return { mode: 'idle', labelKind: null, magnetEl: null };
  }
  return resolveCursorTarget(document.elementFromPoint(clientX, clientY));
}

/**
 * Cursor magnético líquido de doble capa sincronizado al único gsap.ticker:
 * - Núcleo puntual de precisión (cero latencia)
 * - Halo elástico con deformación por velocidad (velocity stretch) y atracción magnética
 * - Lente óptico (mix-blend-mode: difference) sobre titulares y anillo de campo sobre el Hero
 * - Pulso expansivo al hacer clic y degradado nativo en inputs, táctil y reduced-motion.
 */
export function OpticalCursor({ disabled }: OpticalCursorProps) {
  const { dict } = useI18n();
  const { activeWorkSlug } = useAtmosphere();

  const [finePointer, setFinePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });
  const [visible, setVisible] = useState<boolean>(false);
  const [pressed, setPressed] = useState<boolean>(false);
  const [mode, setMode] = useState<CursorMode>('idle');
  const [labelKind, setLabelKind] = useState<CursorLabelKind | null>(null);
  const [pulseSeq, setPulseSeq] = useState<number>(0);

  const coreRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const rippleRef = useRef<HTMLDivElement | null>(null);

  const simRef = useRef<CursorSimState>({
    rawX: -120,
    rawY: -120,
    haloX: -120,
    haloY: -120,
    prevHaloX: -120,
    prevHaloY: -120,
    angleDeg: 0,
    initialized: false,
    active: false,
    mode: 'idle',
    magnetEl: null,
  });

  const applyResolved = useCallback((resolved: ResolvedTarget) => {
    simRef.current.mode = resolved.mode;
    simRef.current.magnetEl = resolved.magnetEl;
    setMode((prev) => (prev === resolved.mode ? prev : resolved.mode));
    setLabelKind((prev) => (prev === resolved.labelKind ? prev : resolved.labelKind));
  }, []);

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

  // Oculta el puntero nativo solo mientras el cursor personalizado esté activo y fuera de inputs
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const shouldHideNative = !disabled && finePointer && visible && mode !== 'text';
    if (shouldHideNative) {
      document.documentElement.dataset.customCursor = 'active';
    } else {
      delete document.documentElement.dataset.customCursor;
    }
    return () => {
      delete document.documentElement.dataset.customCursor;
    };
  }, [disabled, finePointer, visible, mode]);

  useEffect(() => {
    if (disabled || !finePointer) {
      registerCursorTickCallback(null);
      return;
    }

    let scrollRaf = 0;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const sim = simRef.current;
      sim.rawX = event.clientX;
      sim.rawY = event.clientY;
      sim.active = true;

      if (!sim.initialized) {
        sim.haloX = event.clientX;
        sim.haloY = event.clientY;
        sim.prevHaloX = event.clientX;
        sim.prevHaloY = event.clientY;
        sim.initialized = true;
      }

      if (coreRef.current !== null) {
        coreRef.current.style.transform = `translate3d(${String(event.clientX)}px, ${String(event.clientY)}px, 0)`;
      }

      setVisible((prev) => (prev ? prev : true));

      const targetEl = event.target instanceof Element ? event.target : null;
      applyResolved(resolveCursorTarget(targetEl));
    };

    const handleDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || event.button !== 0) return;
      setPressed(true);
      if (simRef.current.mode !== 'text') {
        if (rippleRef.current !== null) {
          rippleRef.current.style.transform = `translate3d(${String(event.clientX)}px, ${String(event.clientY)}px, 0)`;
        }
        setPulseSeq((prev) => prev + 1);
      }
    };

    const handleUp = () => {
      setPressed(false);
    };

    const handleScroll = () => {
      if (!simRef.current.active || scrollRaf !== 0) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        const sim = simRef.current;
        if (!sim.active) return;
        applyResolved(resolveTargetAtPoint(sim.rawX, sim.rawY));
      });
    };

    const handleLeave = () => {
      simRef.current.active = false;
      simRef.current.magnetEl = null;
      setVisible(false);
      setPressed(false);
      setMode('idle');
      setLabelKind(null);
    };

    registerCursorTickCallback((_elapsedSec, dtSec) => {
      const sim = simRef.current;
      const haloEl = haloRef.current;
      if (!sim.initialized || haloEl === null) return;

      let targetX = sim.rawX;
      let targetY = sim.rawY;

      if (sim.mode === 'interactive' && sim.magnetEl !== null && sim.magnetEl.isConnected) {
        const rect = sim.magnetEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0 && rect.width <= 320 && rect.height <= 180) {
          const pulled = computeMagneticPull(sim.rawX, sim.rawY, rect, 0.2);
          targetX = pulled.x;
          targetY = pulled.y;
        }
      }

      const followLambda = sim.mode === 'labeled' ? 18 : 13.5;
      const alpha = 1 - Math.exp(-dtSec * followLambda);
      sim.haloX += (targetX - sim.haloX) * alpha;
      sim.haloY += (targetY - sim.haloY) * alpha;

      const invDt = 1 / Math.max(dtSec, 0.001);
      const vx = (sim.haloX - sim.prevHaloX) * invDt;
      const vy = (sim.haloY - sim.prevHaloY) * invDt;
      sim.prevHaloX = sim.haloX;
      sim.prevHaloY = sim.haloY;

      const allowJelly = sim.mode !== 'labeled' && sim.mode !== 'text';
      if (allowJelly) {
        const jelly = computeJellyMetrics(vx, vy, sim.angleDeg, sim.mode === 'repel' ? 0.22 : 0.36);
        sim.angleDeg = jelly.angleDeg;
        haloEl.style.transform = `translate3d(${sim.haloX.toFixed(2)}px, ${sim.haloY.toFixed(2)}px, 0) rotate(${jelly.angleDeg.toFixed(1)}deg) scale(${jelly.scaleX.toFixed(3)}, ${jelly.scaleY.toFixed(3)})`;
      } else {
        haloEl.style.transform = `translate3d(${sim.haloX.toFixed(2)}px, ${sim.haloY.toFixed(2)}px, 0)`;
      }
    });

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerdown', handleDown, { passive: true });
    window.addEventListener('pointerup', handleUp, { passive: true });
    window.addEventListener('pointercancel', handleUp, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      registerCursorTickCallback(null);
      if (scrollRaf !== 0) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerdown', handleDown);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [disabled, finePointer, applyResolved]);

  // Limpia cápsula contextual al abrir o cerrar el modal de detalles
  useEffect(() => {
    if (disabled || !finePointer) return;
    simRef.current.active = false;
    simRef.current.magnetEl = null;
    simRef.current.mode = 'idle';
    const rafId = window.requestAnimationFrame(() => {
      setMode('idle');
      setLabelKind(null);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [activeWorkSlug, disabled, finePointer]);

  if (disabled || !finePointer) return null;

  const isVisibleLayer = visible && mode !== 'text';
  const label = labelKind !== null ? dict.cursor[labelKind] : '';
  const glyph = labelKind !== null ? ACTION_GLYPHS[labelKind] : '';
  const isBlendMode = mode === 'lens';

  return (
    <>
      <div
        ref={haloRef}
        aria-hidden="true"
        className={styles.haloLayer}
        data-visible={isVisibleLayer ? 'true' : 'false'}
        data-blend={isBlendMode ? 'difference' : 'normal'}
      >
        <span
          className={styles.haloShape}
          data-mode={mode}
          data-pressed={pressed ? 'true' : 'false'}
        >
          {mode === 'repel' ? <span className={styles.orbitRing} /> : null}
          {mode === 'labeled' && labelKind !== null ? (
            <span className={styles.pillContent}>
              <span className={styles.label}>{label}</span>
              <span className={styles.glyph}>{glyph}</span>
            </span>
          ) : null}
        </span>
      </div>

      <div
        ref={coreRef}
        aria-hidden="true"
        className={styles.coreLayer}
        data-visible={isVisibleLayer && mode !== 'labeled' && mode !== 'lens' ? 'true' : 'false'}
      >
        <span
          className={styles.coreDot}
          data-mode={mode}
          data-pressed={pressed ? 'true' : 'false'}
        />
      </div>

      <div ref={rippleRef} aria-hidden="true" className={styles.rippleLayer}>
        {pulseSeq > 0 ? <span key={pulseSeq} className={styles.rippleRing} /> : null}
      </div>
    </>
  );
}
