import { LAB_THRESHOLD_COPY } from '../content/labThresholdCopy.ts';
import styles from './ThresholdHeroOverlay.module.css';

interface ThresholdHeroOverlayProps {
  readonly reducedMotion: boolean;
}

/**
 * Estudio tipografico de Estancia I (Umbral Solar).
 * Lamina opaca en piedra caliza (--color-stone-elevated) con contraste WCAG 2.2 AA verificado
 * en jade, terracotta y garnet, sin glassmorphism ni selector publico de paleta.
 */
export function ThresholdHeroOverlay({ reducedMotion }: ThresholdHeroOverlayProps) {
  return (
    <main className={styles['overlayRoot']}>
      <header className={styles['topBar']}>
        <p className={`${styles['roomMarker'] ?? ''} tabular-nums`}>
          <span className={styles['roomIndex']}>{LAB_THRESHOLD_COPY.roomIndex}</span>
          <span>{LAB_THRESHOLD_COPY.roomLabel}</span>
        </p>
      </header>

      <section aria-labelledby="hero-author-title" className={styles['plaqueWrap']}>
        <div className={styles['limestonePlaque']}>
          <p className={`${styles['eyebrow'] ?? ''} tabular-nums`}>
            {LAB_THRESHOLD_COPY.eyebrow}
          </p>
          <h1 id="hero-author-title" className={styles['title']}>
            {LAB_THRESHOLD_COPY.firstName}{' '}
            <span className={styles['titleItalic']}>{LAB_THRESHOLD_COPY.lastName}</span>
          </h1>
          <p className={styles['subtitle']}>{LAB_THRESHOLD_COPY.headline}</p>
          <div className={`${styles['hintRow'] ?? ''} tabular-nums`}>
            <span>{LAB_THRESHOLD_COPY.location}</span>
            <span>
              {reducedMotion
                ? LAB_THRESHOLD_COPY.waterPromptReduced
                : LAB_THRESHOLD_COPY.waterPromptActive}
            </span>
          </div>
        </div>
      </section>
    </main>
  );
}
