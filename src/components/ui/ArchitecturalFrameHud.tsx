import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { FRAME_INPUT } from '../../motion/atmosphereStore.ts';
import styles from './ArchitecturalFrameHud.module.css';

interface ArchitecturalFrameHudProps {
  readonly reducedMotion: boolean;
}

/**
 * Medidor lateral minimalista de progreso espacial (cero re-renders en React).
 */
export function ArchitecturalFrameHud({ reducedMotion }: ArchitecturalFrameHudProps) {
  const fillRef = useRef<HTMLSpanElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    let lastPct = -1;
    const tick = () => {
      const p = Math.min(Math.max(FRAME_INPUT.scrollProgress, 0), 1);
      if (fillRef.current !== null) {
        fillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      const rounded = Math.round(p * 100);
      if (rounded !== lastPct && labelRef.current !== null) {
        lastPct = rounded;
        labelRef.current.textContent = `${String(rounded).padStart(2, '0')}%`;
      }
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div aria-hidden="true" className={styles.rail}>
      <div className={styles.track}>
        <span ref={fillRef} className={styles.fill} />
      </div>
      <span ref={labelRef} className={styles.pct}>
        00%
      </span>
    </div>
  );
}
