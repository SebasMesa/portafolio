import type { CSSProperties } from 'react';
import styles from './HeroName.module.css';

interface HeroNameProps {
  readonly firstName: string;
  readonly lastName: string;
  readonly offer: string;
  readonly reducedMotion: boolean;
  readonly onTitleClick?: () => void;
}

/**
 * Un único <h1> que contiene nombre + oferta:
 * - Nombre con letras que ruedan al pasar el cursor (solo puntero fino).
 * - Legible desde el primer cuadro (sin opacity: 0 bloqueante; entrada <= 600 ms por transform).
 * - Oferta debajo en Cabinet Grotesk, color principal.
 */
export function HeroName({
  firstName,
  lastName,
  offer,
  reducedMotion,
  onTitleClick,
}: HeroNameProps) {
  const firstChars = Array.from(firstName);
  const lastChars = Array.from(lastName);

  const renderChar = (char: string, index: number, key: string) => (
    <span key={key} className={styles.mask}>
      <span className={styles.rise} style={{ '--i': String(index) } as CSSProperties}>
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
      data-motion={reducedMotion ? 'reduced' : 'full'}
    >
      <h1 id="hero-display-heading" className={styles.heading}>
        <span
          className={styles.nameBlock}
          aria-label={`${firstName} ${lastName}.`}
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
        </span>

        <span className={styles.offerLine}>{offer}</span>
      </h1>
    </div>
  );
}
