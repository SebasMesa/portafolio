import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { ScrollScrubText } from '../components/ui/ScrollScrubText.tsx';
import { CRAFT_BANDS } from '../content/craft.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './CraftSection.module.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * "Qué puedo hacer": cada fila habla en dos registros a la vez.
 * Izquierda, en palabras de cualquier dueño de negocio. Derecha, el mismo trabajo visto por dentro,
 * con el nombre técnico y las tecnologías en monoespaciada.
 */
export function CraftSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null || reducedMotion) return;
      ScrollTrigger.create({
        trigger: root,
        start: 'top 78%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  return (
    <section ref={rootRef} id={sectionId} aria-labelledby="craft-heading" className={styles.craft}>
      <div aria-hidden="true" className={styles.archDivider}>
        <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className={styles.archSvg}>
          <path d="M0,42 Q600,0 1200,42" className={styles.archPath} />
        </svg>
      </div>

      <div className={styles.inner}>
        <div className={styles.headerGrid}>
          <div id="craft-heading">
            <KineticHeadline
              as="h2"
              visible={headingVisible}
              className={styles.heading}
              lines={[
                {
                  key: 'craft-title',
                  content: (
                    <>
                      {dict.craft.titleRegular}{' '}
                      <span className={styles.headingLight}>{dict.craft.titleLight}</span>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <ScrollScrubText
            text={dict.craft.manifesto}
            reducedMotion={reducedMotion}
            className={styles.manifesto}
          />
        </div>

        <div className={styles.columnsHead} aria-hidden="true">
          <span>{dict.craft.plainColumn}</span>
          <span>{dict.craft.technicalColumn}</span>
        </div>

        <ul className={styles.ledger}>
          {CRAFT_BANDS.map((band) => (
            <li key={band.id} className={styles.band}>
              <div className={styles.outside}>
                <h3 className={styles.bandTitle}>{band.title[locale]}</h3>
                <p className={styles.plain}>{band.plain[locale]}</p>
              </div>

              <div className={styles.inside}>
                <p className={styles.techTitle}>
                  <span className="sr-only">{dict.craft.technicalColumn}: </span>
                  {band.technicalTitle[locale]}
                </p>
                <p className={styles.techDesc}>{band.technical[locale]}</p>
                <ul className={styles.techRow}>
                  {band.technologies.map((tech) => {
                    const label = typeof tech === 'string' ? tech : tech[locale];
                    const key = typeof tech === 'string' ? tech : tech.es;
                    return <li key={key}>{label}</li>;
                  })}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
