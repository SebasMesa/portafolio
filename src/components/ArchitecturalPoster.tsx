import styles from './ArchitecturalPoster.module.css';

interface ArchitecturalPosterProps {
  readonly isSceneReady: boolean;
}

/**
 * Poster arquitectonico CSS inmediato para LCP instantaneo (< 1.2 s).
 * Se desvanece suavemente una vez compilado el primer fotograma WebGL2.
 */
export function ArchitecturalPoster({ isSceneReady }: ArchitecturalPosterProps) {
  return (
    <div
      aria-hidden="true"
      className={isSceneReady ? `${styles['poster'] ?? ''} ${styles['posterReady'] ?? ''}` : (styles['poster'] ?? '')}
    />
  );
}
