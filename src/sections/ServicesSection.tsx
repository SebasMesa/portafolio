import { useEffect, useRef, useState } from 'react';
import { FlipSwitch, type PieceFace } from '../components/ui/FlipSwitch.tsx';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { CRAFT_BANDS } from '../content/craft.ts';
import { SERVICES } from '../content/services.ts';
import { useI18n } from '../i18n/useI18n.ts';
import {
  registerFlippablePiece,
  updateFlippablePieceState,
} from '../motion/insideCoordinator.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './ServicesSection.module.css';

/**
 * Sección 4.4 · Servicios con el stack técnico en el reverso:
 * - Un único control "Por fuera | Por dentro" gobierna toda la sección y sincroniza la escultura 3D.
 * - Por fuera: lo que recibe el negocio en lenguaje directo.
 * - Por dentro: las tecnologías con las que se construye.
 * - Botón "Ver todo el stack" expande las 4 bandas completas de CRAFT_BANDS con filetes de 1 px.
 */
export function ServicesSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [face, setFace] = useState<PieceFace>('outside');
  const [fullStackOpen, setFullStackOpen] = useState<boolean>(false);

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
      { threshold: 0.15 },
    );
    observer.observe(root);
    return () => {
      observer.disconnect();
    };
  }, [reducedMotion]);

  useEffect(() => {
    return registerFlippablePiece('services-section', () => rootRef.current, face === 'inside');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    updateFlippablePieceState('services-section', face === 'inside');
  }, [face]);

  const isInside = face === 'inside';

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="services-heading"
      className={styles.services}
      data-cara={face}
    >
      <div className={styles.inner}>
        <div className={styles.topHeader}>
          <div id="services-heading">
            <KineticHeadline
              as="h2"
              visible={headingVisible}
              className={styles.heading}
              lines={[
                {
                  key: 'services-title',
                  content: (
                    <>
                      {dict.services.titleRegular}{' '}
                      <strong className={styles.headingEmphasis}>
                        {dict.services.titleHighlight}
                      </strong>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <div className={styles.controlCluster}>
            <p className={styles.modeCaption}>
              {isInside ? dict.services.insideHint : dict.services.outsideHint}
            </p>
            <FlipSwitch
              value={face}
              onChange={setFace}
              legend={dict.services.switchLegend}
              outsideLabel={dict.works.outsideLabel}
              insideLabel={dict.works.insideLabel}
            />
          </div>
        </div>

        <ol className={styles.ledger}>
          {SERVICES.map((service) => (
            <li key={service.id} className={styles.row}>
              <span className={styles.rowIndex}>{service.index}</span>
              <h3 className={styles.rowTitle}>{service.title[locale]}</h3>

              <div className={styles.rowFaceSlot}>
                <p
                  className={styles.outsideCopy}
                  data-active={!isInside ? 'true' : 'false'}
                  aria-hidden={isInside}
                >
                  {service.outside[locale]}
                </p>
                <p
                  className={styles.insideCopy}
                  data-active={isInside ? 'true' : 'false'}
                  aria-hidden={!isInside}
                >
                  {service.inside[locale]}
                </p>
              </div>
            </li>
          ))}
        </ol>

        <div className={styles.stackDrawerWrap}>
          <button
            type="button"
            className={styles.stackToggle}
            aria-expanded={fullStackOpen}
            aria-controls="full-stack-panel"
            onClick={() => {
              setFullStackOpen((prev) => !prev);
            }}
          >
            <span>
              {fullStackOpen ? dict.services.hideStackLabel : dict.services.fullStackLabel}
            </span>
            <span aria-hidden="true">{fullStackOpen ? '−' : '+'}</span>
          </button>

          {fullStackOpen ? (
            <ol id="full-stack-panel" className={styles.fullStackLedger}>
              {CRAFT_BANDS.map((band) => (
                <li key={band.id} className={styles.stackBandRow}>
                  <span className={styles.stackBandIndex}>{band.index}</span>
                  <div className={styles.stackBandContent}>
                    <h4 className={styles.stackBandTitle}>{band.title[locale]}</h4>
                    <p className={styles.stackBandDesc}>{band.description[locale]}</p>
                  </div>
                  <ul className={styles.techList}>
                    {band.technologies.map((tech) => {
                      const label = typeof tech === 'string' ? tech : tech[locale];
                      const key = typeof tech === 'string' ? tech : tech.es;
                      return <li key={key}>{label}</li>;
                    })}
                  </ul>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      </div>
    </section>
  );
}
