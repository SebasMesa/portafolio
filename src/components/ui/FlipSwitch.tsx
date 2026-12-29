import { useId } from 'react';
import styles from './FlipSwitch.module.css';

export type PieceFace = 'outside' | 'inside';

interface FlipSwitchProps {
  readonly value: PieceFace;
  readonly onChange: (next: PieceFace) => void;
  readonly legend: string;
  readonly outsideLabel: string;
  readonly insideLabel: string;
  readonly className?: string | undefined;
}

/**
 * Conmutador accesible "Por fuera | Por dentro" con dos <input type="radio"> reales
 * dentro de un <fieldset> con leyenda accesible, altura táctil >= 44 px e indicador deslizante GPU.
 */
export function FlipSwitch({
  value,
  onChange,
  legend,
  outsideLabel,
  insideLabel,
  className,
}: FlipSwitchProps) {
  const groupId = useId();
  const outsideId = `${groupId}-outside`;
  const insideId = `${groupId}-inside`;
  const radioName = `${groupId}-face`;
  const isInside = value === 'inside';

  return (
    <fieldset
      className={[styles.fieldset, className].filter(Boolean).join(' ')}
      data-face={value}
    >
      <legend className="sr-only">{legend}</legend>

      <div className={styles.track}>
        <span
          aria-hidden="true"
          className={styles.thumb}
          data-position={isInside ? 'inside' : 'outside'}
        />

        <label
          htmlFor={outsideId}
          className={styles.option}
          data-active={!isInside ? 'true' : 'false'}
        >
          <input
            id={outsideId}
            type="radio"
            name={radioName}
            value="outside"
            checked={!isInside}
            onChange={() => {
              onChange('outside');
            }}
            className={styles.radio}
          />
          <span className={styles.optionText}>
            <span aria-hidden="true" className={styles.dot} />
            {outsideLabel}
          </span>
        </label>

        <label
          htmlFor={insideId}
          className={styles.option}
          data-active={isInside ? 'true' : 'false'}
        >
          <input
            id={insideId}
            type="radio"
            name={radioName}
            value="inside"
            checked={isInside}
            onChange={() => {
              onChange('inside');
            }}
            className={styles.radio}
          />
          <span className={styles.optionText}>
            <span aria-hidden="true" className={styles.gridGlyph} />
            {insideLabel}
          </span>
        </label>
      </div>
    </fieldset>
  );
}
