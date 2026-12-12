import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { MagneticButton } from '../components/ui/MagneticButton.tsx';
import { SpecularTiltStage } from '../components/works/SpecularTiltStage.tsx';
import { CampusWorkbench } from '../components/works/CampusWorkbench.tsx';
import { BoncoBlueprintStage } from '../components/works/BoncoBlueprintStage.tsx';
import { PROJECTS } from '../content/projects.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { setHoverMoodOverride } from '../motion/atmosphereStore.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './WorksSection.module.css';

gsap.registerPlugin(ScrollTrigger);

export function WorksSection({
  sectionId,
  reducedMotion,
  onOpenWork,
}: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const activeProject = PROJECTS[activeIndex] ?? PROJECTS[0];

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null || reducedMotion) return;

      ScrollTrigger.create({
        trigger: root,
        start: 'top 76%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  if (activeProject === undefined) return null;

  const selectProject = (index: number) => {
    const next = PROJECTS[index];
    if (next === undefined) return;
    setActiveIndex(index);
    setHoverMoodOverride(next.opticalMood);
  };

  const formattedIndex = String(activeIndex + 1).padStart(2, '0');

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="works-heading"
      className={styles.works}
      onPointerEnter={() => {
        setHoverMoodOverride(activeProject.opticalMood);
      }}
      onPointerLeave={() => {
        setHoverMoodOverride(null);
      }}
    >
      <div className={styles.inner}>
        <div className={styles.topHeader}>
          <div id="works-heading">
            <KineticHeadline
              as="h2"
              visible={headingVisible}
              className={styles.heading}
              lines={[
                {
                  key: 'works-title',
                  content: (
                    <>
                      {dict.works.titleRegular}{' '}
                      <span className={styles.headingLight}>{dict.works.titleLight}</span>
                    </>
                  ),
                },
              ]}
            />
          </div>

          <div
            role="tablist"
            aria-label={dict.works.projectSwitcherLabel}
            className={styles.switcher}
          >
            {PROJECTS.map((project, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={project.slug}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={styles.switchTab}
                  data-active={isSelected ? 'true' : 'false'}
                  onClick={() => {
                    selectProject(idx);
                  }}
                >
                  <span className={styles.switchIndex}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span>{project.title}</span>
                </button>
              );
            })}
          </div>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={activeProject.slug}
            role="tabpanel"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: 0 }
            }
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            className={styles.cinemaStage}
          >
            <SpecularTiltStage reducedMotion={reducedMotion}>
              {activeProject.visualKind === 'interactive-campus' &&
              activeProject.architecture !== undefined ? (
                <CampusWorkbench modules={activeProject.architecture.modules} />
              ) : (
                <BoncoBlueprintStage
                  openLabel={dict.works.openCaseStudy}
                  onOpenDetails={() => {
                    onOpenWork(activeProject.slug);
                  }}
                />
              )}
            </SpecularTiltStage>

            <div className={styles.thesisCol}>
              <span aria-hidden="true" className={styles.indexWatermark}>
                {formattedIndex}
              </span>

              <div className={styles.titleGroup}>
                <h3 className={styles.projectTitle}>{activeProject.title}</h3>
                <span className={styles.projectMeta}>
                  {activeProject.featured
                    ? `${dict.works.featuredTag} · ${activeProject.category[locale]}`
                    : activeProject.category[locale]}
                </span>
              </div>

              <p className={styles.summary}>{activeProject.summary[locale]}</p>

              {activeProject.scope !== undefined ? (
                <p className={styles.scopeNote}>{activeProject.scope[locale]}</p>
              ) : null}

              <ul
                aria-label={dict.works.stackNoteLabel}
                className={styles.stackList}
              >
                {activeProject.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              <div className={styles.actionsRow}>
                <MagneticButton
                  className={styles.portalBtn}
                  strength={0.28}
                  cursorKind="open"
                  onClick={() => {
                    onOpenWork(activeProject.slug);
                  }}
                >
                  <span>{dict.works.openCaseStudy}</span>
                  <span aria-hidden="true">→</span>
                </MagneticButton>

                {activeProject.links?.live !== undefined ? (
                  <a
                    href={activeProject.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.liveLink}
                    data-cursor="visit"
                  >
                    {dict.works.visitLive} ↗
                  </a>
                ) : null}
              </div>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  );
}
