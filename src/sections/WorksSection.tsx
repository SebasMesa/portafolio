import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { PROJECTS } from '../content/projects.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { setHoverMoodOverride } from '../motion/atmosphereStore.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './WorksSection.module.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Índice minimalista de proyectos destacados:
 * Muestra solo título, categoría y una línea clara por proyecto; al pasar el cursor
 * cambia sutilmente el material y orientación de la escultura 3D, y al hacer clic
 * abre el portal a pantalla completa con la demo interactiva, capturas y arquitectura.
 */
export function WorksSection({
  sectionId,
  reducedMotion,
  onOpenWork,
}: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null || reducedMotion) return;

      ScrollTrigger.create({
        trigger: root,
        start: 'top 90%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="works-heading"
      className={styles.works}
      onPointerLeave={() => {
        setHoveredSlug(null);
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

          <p className={styles.indexHint}>{dict.works.indexHint}</p>
        </div>

        <ol className={styles.ledger}>
          {PROJECTS.map((project, idx) => {
            const formattedIndex = String(idx + 1).padStart(2, '0');
            const isDimmed = hoveredSlug !== null && hoveredSlug !== project.slug;
            const shortLine =
              dict.works.shortSummaries[project.slug] ?? project.summary[locale];

            return (
              <li
                key={project.slug}
                className={styles.rowItem}
                data-dimmed={isDimmed ? 'true' : 'false'}
                onPointerEnter={() => {
                  setHoveredSlug(project.slug);
                  setHoverMoodOverride(project.opticalMood);
                }}
              >
                <div className={styles.rowShell}>
                  <button
                    type="button"
                    className={styles.rowButton}
                    data-cursor="open"
                    onFocus={() => {
                      setHoveredSlug(project.slug);
                      setHoverMoodOverride(project.opticalMood);
                    }}
                    onBlur={() => {
                      setHoveredSlug(null);
                    }}
                    onClick={() => {
                      onOpenWork(project.slug);
                    }}
                  >
                    <span className={styles.rowIndex}>{formattedIndex}</span>

                    <span className={styles.rowContent}>
                      <span className={styles.rowHeadingLine}>
                        <span className={styles.projectTitle}>{project.title}</span>
                        <span className={styles.projectCategory}>
                          {project.category[locale]}
                        </span>
                      </span>
                      <span className={styles.projectLine}>{shortLine}</span>
                    </span>

                    <span className={styles.rowCta}>
                      <span>{dict.works.openCaseStudy}</span>
                      <span aria-hidden="true" className={styles.rowArrow}>
                        ↗
                      </span>
                    </span>
                  </button>

                  {project.links?.live !== undefined ? (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.liveLink}
                      data-cursor="visit"
                    >
                      {dict.works.visitLive} ↗
                    </a>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
