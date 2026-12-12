import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { EDUCATION_MILESTONES } from '../content/education.ts';
import { useI18n } from '../i18n/useI18n.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './EducationSection.module.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Recorrido académico con composición editorial asimétrica:
 * - Izquierda fija sobre la escultura 3D desplazada al flanco izquierdo: titular + año monumental reactivo en Syne.
 * - Derecha: índice limpio con líneas finas que ilumina cada etapa al recorrer o seleccionar.
 */
export function EducationSection({ sectionId, reducedMotion }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [selectedId, setSelectedId] = useState<string>(EDUCATION_MILESTONES[0]?.id ?? '');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null || reducedMotion) return;

      ScrollTrigger.create({
        trigger: root,
        start: 'top 80%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  const activeId = hoveredId ?? selectedId;
  const activeMilestone =
    EDUCATION_MILESTONES.find((m) => m.id === activeId) ?? EDUCATION_MILESTONES[0];

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="education-heading"
      className={styles.education}
      onPointerLeave={() => {
        setHoveredId(null);
      }}
    >
      <div aria-hidden="true" className={styles.archDivider}>
        <svg viewBox="0 0 1200 44" preserveAspectRatio="none" className={styles.archSvg}>
          <path d="M0,2 Q600,44 1200,2" className={styles.archPath} />
        </svg>
      </div>

      <div className={styles.inner}>
        <div className={styles.stickyStage}>
          <div id="education-heading">
            <KineticHeadline
              as="h2"
              visible={headingVisible}
              className={styles.heading}
              lines={[
                {
                  key: 'education-title',
                  content: (
                    <>
                      {dict.education.titleRegular}{' '}
                      <span className={styles.headingLight}>{dict.education.titleLight}</span>
                    </>
                  ),
                },
              ]}
            />
          </div>

          {activeMilestone !== undefined ? (
            <div className={styles.yearSpotlight} aria-live="polite">
              <div className={styles.yearMask}>
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={`${activeMilestone.id}-${activeMilestone.yearDisplay}`}
                    className={styles.yearMonument}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -18 }}
                    transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                  >
                    {activeMilestone.yearDisplay}
                  </motion.span>
                </AnimatePresence>
              </div>

              <div className={styles.spotlightCaption}>
                <span className={styles.spotlightStage}>
                  {activeMilestone.stageLabel[locale]}
                </span>
                <span className={styles.spotlightInst}>
                  {activeMilestone.institution[locale]}
                </span>
              </div>

              <div aria-hidden="true" className={styles.segmentRail}>
                {EDUCATION_MILESTONES.map((milestone) => (
                  <span
                    key={milestone.id}
                    className={styles.segment}
                    data-active={milestone.id === activeMilestone.id ? 'true' : 'false'}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <ol className={styles.ledger}>
          {EDUCATION_MILESTONES.map((milestone) => {
            const isActive = milestone.id === activeId;
            const isDimmed = hoveredId !== null && hoveredId !== milestone.id;

            return (
              <li
                key={milestone.id}
                className={styles.rowItem}
                data-active={isActive ? 'true' : 'false'}
                data-dimmed={isDimmed ? 'true' : 'false'}
                onPointerEnter={() => {
                  setHoveredId(milestone.id);
                }}
              >
                <button
                  type="button"
                  className={styles.rowButton}
                  aria-pressed={selectedId === milestone.id}
                  onFocus={() => {
                    setHoveredId(milestone.id);
                  }}
                  onBlur={() => {
                    setHoveredId(null);
                  }}
                  onClick={() => {
                    setSelectedId(milestone.id);
                  }}
                >
                  <span className={styles.metaRow}>
                    <span className={styles.metaLeft}>
                      <span className={styles.rowIndex}>{milestone.index}</span>
                      <span className={styles.period}>{milestone.period[locale]}</span>
                    </span>
                    <span className={styles.statusBadge} data-status={milestone.status}>
                      {milestone.statusLabel[locale]}
                    </span>
                  </span>

                  <h3 className={styles.milestoneTitle}>{milestone.title[locale]}</h3>
                  <span className={styles.institution}>{milestone.institution[locale]}</span>
                  <p className={styles.summary}>{milestone.summary[locale]}</p>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
