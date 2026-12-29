import { useEffect } from 'react';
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

  if (toast === null) return null;

  return (
    <div aria-live="polite" aria-atomic="true" className={styles.wrap}>
      <div
        key={toast.id}
        role="status"
        className={styles.pill}
        data-reduced={reducedMotion ? 'true' : 'false'}
      >
        <span aria-hidden="true" className={styles.dot} />
        <span>{toast.message}</span>
      </div>
    </div>
  );
}
