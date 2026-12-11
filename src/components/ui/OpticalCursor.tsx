import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';
import { useI18n } from '../../i18n/useI18n.ts';
import { useAtmosphere } from '../../motion/atmosphereStore.ts';
import styles from './OpticalCursor.module.css';

type CursorKind = 'open' | 'interact' | 'visit' | 'copy';

interface OpticalCursorProps {
  readonly disabled: boolean;
}

function isCursorKind(value: string | null): value is CursorKind {
  return value === 'open' || value === 'interact' || value === 'visit' || value === 'copy';
}

function resolveKindAtPoint(clientX: number, clientY: number): CursorKind | null {
  if (typeof document === 'undefined') return null;
  const hit = document.elementFromPoint(clientX, clientY);
  const target = hit !== null ? hit.closest('[data-cursor]') : null;
  const attr = target !== null ? target.getAttribute('data-cursor') : null;
  return isCursorKind(attr) ? attr : null;
}

/**
 * Cursor óptico contextual con resorte físico Motion.
 * Activo solo en punteros finos (hover: hover) y sin movimiento reducido.
 * Re-evalúa el elemento bajo el puntero al hacer scroll o abrir/cerrar el Caso de Estudio.
 */
export function OpticalCursor({ disabled }: OpticalCursorProps) {
  const { dict } = useI18n();
  const { activeWorkSlug } = useAtmosphere();
  const [finePointer, setFinePointer] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  });
  const [visible, setVisible] = useState<boolean>(false);
  const [cursorKind, setCursorKind] = useState<CursorKind | null>(null);
  const lastPosRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -100,
    y: -100,
    active: false,
  });

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const x = useSpring(rawX, { stiffness: 420, damping: 34, mass: 0.45 });
  const y = useSpring(rawY, { stiffness: 420, damping: 34, mass: 0.45 });

  const syncFromLastPos = useCallback(() => {
    const pos = lastPosRef.current;
    if (!pos.active) return;
    const nextKind = resolveKindAtPoint(pos.x, pos.y);
    setCursorKind((prev) => (prev === nextKind ? prev : nextKind));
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

  useEffect(() => {
    if (disabled || !finePointer) return;

    let scrollRaf = 0;

    const handleMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      lastPosRef.current = { x: event.clientX, y: event.clientY, active: true };
      rawX.set(event.clientX);
      rawY.set(event.clientY);
      setVisible((prev) => (prev ? prev : true));

      const target = event.target instanceof Element ? event.target.closest('[data-cursor]') : null;
      const attr = target !== null ? target.getAttribute('data-cursor') : null;
      const nextKind = isCursorKind(attr) ? attr : null;
      setCursorKind((prev) => (prev === nextKind ? prev : nextKind));
    };

    const handleScroll = () => {
      if (!lastPosRef.current.active || scrollRaf !== 0) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        syncFromLastPos();
      });
    };

    const handleLeave = () => {
      lastPosRef.current.active = false;
      setVisible(false);
      setCursorKind(null);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      if (scrollRaf !== 0) window.cancelAnimationFrame(scrollRaf);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('pointerleave', handleLeave);
    };
  }, [disabled, finePointer, rawX, rawY, syncFromLastPos]);

  useEffect(() => {
    if (disabled || !finePointer) return;
    let timerId = 0;
    const rafId = window.requestAnimationFrame(() => {
      setCursorKind(null);
      timerId = window.setTimeout(() => {
        syncFromLastPos();
      }, 140);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== 0) window.clearTimeout(timerId);
    };
  }, [activeWorkSlug, disabled, finePointer, syncFromLastPos]);

  if (disabled || !finePointer) return null;

  const label = cursorKind !== null ? dict.cursor[cursorKind] : '';

  return (
    <motion.div
      aria-hidden="true"
      className={styles.cursorLayer}
      data-visible={visible ? 'true' : 'false'}
      style={{ x, y }}
    >
      <span className={styles.ring} data-mode={cursorKind !== null ? 'labeled' : 'idle'}>
        {cursorKind !== null ? <span className={styles.label}>{label}</span> : null}
      </span>
    </motion.div>
  );
}
