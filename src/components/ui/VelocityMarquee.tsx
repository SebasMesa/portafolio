import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { FRAME_INPUT } from '../../motion/atmosphereStore.ts';
import styles from './VelocityMarquee.module.css';

interface VelocityMarqueeProps {
  readonly items: readonly string[];
  readonly reducedMotion: boolean;
}

/**
 * Cinta tipográfica infinita reactiva a la velocidad del scroll dentro de gsap.ticker.
 * Cero re-renders por frame y degradación limpia a lista estática con reduced-motion.
 */
export function VelocityMarquee({ items, reducedMotion }: VelocityMarqueeProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    if (track === null || reducedMotion) return;

    let offsetPct = 0;
    let lastTime = 0;

    const tick = (timeSec: number) => {
      const dt = lastTime > 0 ? Math.min(Math.max(timeSec - lastTime, 0.001), 0.05) : 0.016;
      lastTime = timeSec;

      const baseSpeed = 2.6;
      const scrollBoost = FRAME_INPUT.scrollVelocity * 3.8;
      offsetPct -= (baseSpeed + scrollBoost) * dt;

      if (offsetPct <= -50) offsetPct += 50;
      if (offsetPct > 0) offsetPct -= 50;

      track.style.transform = `translate3d(${offsetPct.toFixed(3)}%, 0, 0)`;
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
    };
  }, [reducedMotion]);

  return (
    <div className={styles.marqueeWrap}>
      <div ref={trackRef} className={styles.track}>
        <div className={styles.group}>
          {items.map((label) => (
            <span key={`a-${label}`} className={styles.item}>
              <span>{label}</span>
              <span aria-hidden="true" className={styles.sep} />
            </span>
          ))}
        </div>
        <div aria-hidden="true" className={styles.group}>
          {items.map((label) => (
            <span key={`b-${label}`} className={styles.item}>
              <span>{label}</span>
              <span className={styles.sep} />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
