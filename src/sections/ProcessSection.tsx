import { useEffect, useRef, useState } from 'react';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { PROCESS_STEPS } from '../content/services.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './ProcessSection.module.css';

/**
 * Sección 4.5 · Cómo trabajo (corta, 3 pasos sin plazos ni garantías no aprobadas):
 * 01 Me cuentas -> 02 Te muestro -> 03 Lo publico.
 */
export function ProcessSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);

  useEffect(() => {
    const root = rootRef.current;
    if (root === null || reducedMotion || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setHeadingVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
    };
  }, [reducedMotion]);

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="process-heading"
      className={styles.process}
    >
      <div className={styles.inner}>
        <div id="process-heading">
          <KineticHeadline
            as="h2"
            visible={headingVisible}
            className={styles.heading}
            lines={[
              {
                key: 'process-title',
                content: (
                  <>
                    {dict.process.titleRegular}{' '}
                    <span className={styles.headingLight}>{dict.process.titleLight}</span>
                  </>
                ),
              },
            ]}
          />
        </div>

        <ol className={styles.steps}>
          {PROCESS_STEPS.map((step) => (
            <li key={step.id} className={styles.stepRow}>
              <span className={styles.stepIndex}>{step.index}</span>
              <p className={styles.stepText}>
                <strong className={styles.stepLead}>{step.lead[locale]}</strong>{' '}
                <span>{step.detail[locale]}</span>
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
