import { useEffect, useState } from 'react';
import { markIntroComplete } from '../../motion/atmosphereStore.ts';
import styles from './OpeningCurtain.module.css';

interface OpeningCurtainProps {
  readonly skip: boolean;
}

type CurtainPhase = 'hold' | 'opening' | 'done';

/**
 * Cortina editorial rápida (< 850 ms) no bloqueante.
 * Se omite inmediatamente con prefers-reduced-motion o ?no-intro=1.
 */
export function OpeningCurtain({ skip }: OpeningCurtainProps) {
  const [phase, setPhase] = useState<CurtainPhase>(skip ? 'done' : 'hold');
  const [unmounted, setUnmounted] = useState<boolean>(skip);

  useEffect(() => {
    if (skip) {
      markIntroComplete();
      return;
    }

    const startTimer = window.setTimeout(() => {
      setPhase('opening');
      markIntroComplete();
    }, 120);

    const endTimer = window.setTimeout(() => {
      setPhase('done');
      setUnmounted(true);
    }, 920);

    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(endTimer);
    };
  }, [skip]);

  if (unmounted) return null;

  return (
    <div aria-hidden="true" className={styles.curtain} data-phase={phase}>
      <div className={styles.veil} />
      <div className={styles.monogram}>
        <span>S</span>
        <span className={styles.monogramItalic}>M</span>
      </div>
    </div>
  );
}
