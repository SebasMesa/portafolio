import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { dismissToast, useEasterEggState } from './easterEggStore.ts';
import styles from './SecretToast.module.css';

interface SecretToastProps {
  readonly reducedMotion: boolean;
}

export function SecretToast({ reducedMotion }: SecretToastProps) {
  const { toast } = useEasterEggState();

  useEffect(() => {
    if (toast === null) return;
    const timer = window.setTimeout(() => {
      dismissToast();
    }, 3200);
    return () => {
      window.clearTimeout(timer);
    };
  }, [toast]);

  return (
    <div aria-live="polite" aria-atomic="true" className={styles.wrap}>
      <AnimatePresence mode="wait">
        {toast !== null ? (
          <motion.div
            key={toast.id}
            role="status"
            className={styles.pill}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.96 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
          >
            <span aria-hidden="true" className={styles.dot} />
            <span>{toast.message}</span>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
