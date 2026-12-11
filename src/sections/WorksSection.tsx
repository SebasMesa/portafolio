import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { CampusInteractiveArtifact } from '../components/works/CampusInteractiveArtifact.tsx';
import { PROJECTS } from '../content/projects.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { setHoverMoodOverride } from '../motion/atmosphereStore.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './WorksSection.module.css';

gsap.registerPlugin(ScrollTrigger);

interface WorksSectionProps extends SectionComponentProps {
  readonly onOpenWork: (slug: string) => void;
}

export function WorksSection({
  sectionId,
  reducedMotion,
  onOpenWork,
}: WorksSectionProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null) return;

      if (reducedMotion) {
        return;
      }

      ScrollTrigger.create({
        trigger: root,
        start: 'top 76%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });

      const plates = gsap.utils.toArray<HTMLElement>('[data-work-reveal]');
      for (const plate of plates) {
        gsap.fromTo(
          plate,
          { clipPath: 'inset(0 0 100% 0)' },
          {
            clipPath: 'inset(0 0 0% 0)',
            duration: 0.65,
            ease: 'power3.inOut',
            scrollTrigger: {
              trigger: plate,
              start: 'top 92%',
              once: true,
            },
          },
        );
      }

      const parallaxTargets = gsap.utils.toArray<HTMLElement>('[data-work-parallax]');
      for (const target of parallaxTargets) {
        gsap.fromTo(
          target,
          { yPercent: -3.5 },
          {
            yPercent: 3.5,
            ease: 'none',
            scrollTrigger: {
              trigger: target,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      }
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  const featuredProject = PROJECTS.find((p) => p.featured);
  const modularProjects = PROJECTS.filter((p) => !p.featured);

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="works-heading"
      className={styles.works}
    >
      <div className={styles.inner}>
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
                    <em className={styles.headingItalic}>{dict.works.titleItalic}</em>
                  </>
                ),
              },
            ]}
          />
        </div>

        {featuredProject !== undefined ? (
          <article
            className={styles.featuredStage}
            onPointerEnter={() => {
              setHoverMoodOverride(featuredProject.opticalMood);
            }}
            onPointerLeave={() => {
              setHoverMoodOverride(null);
            }}
            onFocusCapture={() => {
              setHoverMoodOverride(featuredProject.opticalMood);
            }}
            onBlurCapture={() => {
              setHoverMoodOverride(null);
            }}
          >
            <div>
              {featuredProject.visualKind === 'interactive-campus' &&
              featuredProject.architecture !== undefined ? (
                <CampusInteractiveArtifact modules={featuredProject.architecture.modules} />
              ) : null}
            </div>

            <div className={styles.thesis}>
              <div className={styles.projectTitleRow}>
                <h3 className={styles.projectTitle}>{featuredProject.title}</h3>
                <span className={styles.projectMeta}>
                  {dict.works.featuredTag} · {featuredProject.category[locale]}
                </span>
              </div>

              <p className={styles.projectSummary}>{featuredProject.summary[locale]}</p>

              <ul className={styles.stackList}>
                {featuredProject.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              <div className={styles.actions}>
                <button
                  type="button"
                  className={styles.primaryAction}
                  data-cursor="open"
                  onClick={() => {
                    onOpenWork(featuredProject.slug);
                  }}
                >
                  <span>{dict.works.openCaseStudy}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </div>
          </article>
        ) : null}

        {modularProjects.map((project) => {
          const heroMedia = project.gallery[0];
          return (
            <article
              key={project.slug}
              className={styles.modularStage}
              onPointerEnter={() => {
                setHoverMoodOverride(project.opticalMood);
              }}
              onPointerLeave={() => {
                setHoverMoodOverride(null);
              }}
              onFocusCapture={() => {
                setHoverMoodOverride(project.opticalMood);
              }}
              onBlurCapture={() => {
                setHoverMoodOverride(null);
              }}
            >
              <div className={styles.thesis}>
                <div className={styles.projectTitleRow}>
                  <h3 className={styles.projectTitle}>{project.title}</h3>
                  <span className={styles.projectMeta}>{project.category[locale]}</span>
                </div>

                <p className={styles.projectSummary}>{project.summary[locale]}</p>

                <ul className={styles.stackList}>
                  {project.stack.map((tech) => (
                    <li key={tech}>{tech}</li>
                  ))}
                </ul>

                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.primaryAction}
                    data-cursor="open"
                    onClick={() => {
                      onOpenWork(project.slug);
                    }}
                  >
                    <span>{dict.works.openCaseStudy}</span>
                    <span aria-hidden="true">→</span>
                  </button>

                  {project.links?.live !== undefined ? (
                    <a
                      href={project.links.live}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.secondaryLink}
                      data-cursor="visit"
                    >
                      {dict.works.visitLive} ↗
                    </a>
                  ) : null}
                </div>
              </div>

              {heroMedia !== undefined ? (
                <button
                  type="button"
                  className={styles.mediaFrame}
                  data-work-reveal
                  data-cursor="open"
                  aria-label={`${dict.works.openCaseStudy}: ${project.title}`}
                  onClick={() => {
                    onOpenWork(project.slug);
                  }}
                >
                  <div className={styles.mediaParallax} data-work-parallax>
                    <img
                      src={heroMedia.src}
                      alt={heroMedia.alt[locale]}
                      width={heroMedia.width}
                      height={heroMedia.height}
                      loading="lazy"
                      decoding="async"
                      className={styles.mediaImage}
                    />
                  </div>
                </button>
              ) : null}
            </article>
          );
        })}
      </div>
    </section>
  );
}
