import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { markIntroComplete } from '../../motion/atmosphereStore.ts';
import styles from './CurvedPreloader.module.css';

interface CurvedPreloaderProps {
  readonly skip: boolean;
}

const FLAT_PATH = 'M0,0 L1000,0 L1000,1000 Q500,1000 0,1000 Z';
const CURVED_PATH = 'M0,0 L1000,0 L1000,260 Q500,520 0,260 Z';
const EXIT_PATH = 'M0,0 L1000,0 L1000,0 Q500,0 0,0 Z';

/**
 * Cortina SVG elástica con curva Bézier y contador cinético (00 -> 100).
 * No bloquea interacción ni penaliza LCP; se omite con prefers-reduced-motion o ?no-intro=1.
 */
export function CurvedPreloader({ skip }: CurvedPreloaderProps) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const [count, setCount] = useState<number>(skip ? 100 : 0);
  const [lifting, setLifting] = useState<boolean>(false);
  const [unmounted, setUnmounted] = useState<boolean>(skip);

  useEffect(() => {
    if (skip) {
      markIntroComplete();
      return;
    }

    const counterState = { value: 0 };
    const tl = gsap.timeline();

    tl.to(counterState, {
      value: 100,
      duration: 0.68,
      ease: 'power3.inOut',
      onUpdate: () => {
        setCount(Math.round(counterState.value));
      },
    });

    tl.add(() => {
      setLifting(true);
      markIntroComplete();
    });

    if (pathRef.current !== null) {
      tl.to(
        pathRef.current,
        {
          attr: { d: CURVED_PATH },
          duration: 0.36,
          ease: 'power2.in',
        },
        '>-0.02',
      ).to(pathRef.current, {
        attr: { d: EXIT_PATH },
        duration: 0.42,
        ease: 'power3.out',
      });
    }

    tl.add(() => {
      setUnmounted(true);
    });

    return () => {
      tl.kill();
    };
  }, [skip]);

  if (unmounted) return null;

  const formattedCount = String(count).padStart(2, '0');

  return (
    <div
      aria-hidden="true"
      className={styles.preloader}
      data-lifting={lifting ? 'true' : 'false'}
    >
      <svg
        className={styles.svgCurtain}
        viewBox="0 0 1000 1000"
        preserveAspectRatio="none"
      >
        <path ref={pathRef} d={FLAT_PATH} className={styles.curtainPath} />
      </svg>

      <div className={styles.topMeta}>
        <span>SEBASTIAN MESA</span>
        <span>MEDELLÍN · COLOMBIA</span>
      </div>

      <div className={styles.bottomRow}>
        <span className={styles.counter}>{formattedCount}</span>
        <span className={styles.statusDot} />
      </div>
    </div>
  );
}
