import { useId, useRef, useState, type KeyboardEvent } from 'react';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './BodegaFlow.module.css';

/**
 * Recorrido de una venta a crédito en cuatro pasos, con las mismas cifras de la prueba guiada de la demo.
 * Pestañas accesibles: clic, toque o flechas del teclado.
 */
export function BodegaFlow() {
  const { dict } = useI18n();
  const flow = dict.works.bodegaFlow;
  const [active, setActive] = useState<number>(0);
  const baseId = useId();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const step = flow.steps[active] ?? flow.steps[0];
  if (step === undefined) return null;

  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const last = flow.steps.length - 1;
    let next = -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') next = active === last ? 0 : active + 1;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') next = active === 0 ? last : active - 1;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = last;
    if (next < 0) return;
    event.preventDefault();
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section className={styles.flow} aria-labelledby={`${baseId}-h`}>
      <div className={styles.head}>
        <h3 id={`${baseId}-h`} className={styles.heading}>
          {flow.heading}
        </h3>
        <p className={styles.intro}>{flow.intro}</p>
      </div>

      <div className={styles.body}>
        <div role="tablist" aria-label={flow.stepsLabel} aria-orientation="vertical" className={styles.tabs}>
          {flow.steps.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${baseId}-tab-${s.id}`}
              aria-selected={i === active}
              aria-controls={`${baseId}-panel`}
              tabIndex={i === active ? 0 : -1}
              className={styles.tab}
              data-done={i < active ? 'true' : 'false'}
              onClick={() => {
                setActive(i);
              }}
              onKeyDown={onKey}
            >
              <span className={styles.tabNumber}>{i + 1}</span>
              <span className={styles.tabLabel}>{s.label}</span>
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${step.id}`}
          className={styles.panel}
        >
          <div key={step.id} className={styles.figure}>
            <p className={styles.figureLabel}>{step.figureLabel}</p>
            <p className={styles.figureValues}>
              <span className={styles.from}>{step.figureFrom}</span>
              <span aria-hidden="true" className={styles.arrow}>
                →
              </span>
              <span className={styles.to}>{step.figureTo}</span>
            </p>
          </div>
          <h4 className={styles.stepTitle}>{step.title}</h4>
          <p className={styles.stepDetail}>{step.detail}</p>
        </div>
      </div>

      <div className={styles.rules}>
        <h4 className={styles.rulesHeading}>{flow.rulesHeading}</h4>
        <ul className={styles.rulesList}>
          {flow.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
