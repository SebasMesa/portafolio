import type { CSSProperties } from 'react';
import styles from './HeroName.module.css';

interface HeroNameProps {
  readonly firstName: string;
  readonly lastName: string;
  readonly reducedMotion: boolean;
  readonly revealReady: boolean;
  readonly onTitleClick?: () => void;
}

/**
 * Nombre de portada en Cabinet Grotesk (misma familia que los títulos de sección):
 * - Entrada: cada letra sube desde una máscara, en cascada corta.
 * - Hover (solo puntero fino): la letra "rueda" y la reemplaza su copia desde abajo.
 * - Punto final en el color de acento, como el punto del encabezado.
 */
export function HeroName({
  firstName,
  lastName,
  reducedMotion,
  revealReady,
  onTitleClick,
}: HeroNameProps) {
  const firstChars = Array.from(firstName);
  const lastChars = Array.from(lastName);

  const renderChar = (char: string, index: number, key: string) => (
    <span key={key} className={styles.mask}>
      <span
        className={styles.rise}
        style={{ '--i': String(index) } as CSSProperties}
      >
        <span className={styles.roll}>
          <span className={styles.face}>{char}</span>
          <span className={styles.faceClone} aria-hidden="true">
            {char}
          </span>
        </span>
      </span>
    </span>
  );

  return (
    <div
      className={styles.stage}
      data-ready={revealReady ? 'true' : 'false'}
      data-motion={reducedMotion ? 'reduced' : 'full'}
    >
      <h1
        id="hero-display-heading"
        className={styles.heading}
        aria-label={`${firstName} ${lastName}`}
        onClick={onTitleClick}
      >
        <span aria-hidden="true" className={styles.line}>
          {firstChars.map((c, i) => renderChar(c, i, `f-${String(i)}`))}
        </span>
        <span aria-hidden="true" className={styles.line}>
          {lastChars.map((c, i) => renderChar(c, firstChars.length + i, `l-${String(i)}`))}
          <span className={styles.mask}>
            <span
              className={[styles.rise, styles.dot].join(' ')}
              style={{ '--i': String(firstChars.length + lastChars.length) } as CSSProperties}
            >
              .
            </span>
          </span>
        </span>
      </h1>
    </div>
  );
}
