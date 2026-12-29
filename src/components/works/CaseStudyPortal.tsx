import { useEffect, useRef } from 'react';
import { PROJECTS, getProjectBySlug } from '../../content/projects.ts';
import { getDossierRenderFlags } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import { pauseScroll, resumeScroll } from '../../motion/scrollRuntime.ts';
import { MagneticButton } from '../ui/MagneticButton.tsx';
import { BodegaInsideDiagram } from './BodegaInsideDiagram.tsx';
import { BoncoInsideFlow } from './BoncoInsideFlow.tsx';
import { CampusWorkbench } from './CampusWorkbench.tsx';
import styles from './CaseStudyPortal.module.css';

interface CaseStudyPortalProps {
  readonly slug: string | null;
  readonly reducedMotion: boolean;
  readonly onClose: () => void;
  readonly onOpenWork: (slug: string) => void;
}

/**
 * Portal editorial a pantalla completa (#obra/<slug>) con transición clip-path,
 * trampa de foco, pausa de Lenis y navegación directa a la siguiente obra.
 */
export function CaseStudyPortal({
  slug,
  reducedMotion,
  onClose,
  onOpenWork,
}: CaseStudyPortalProps) {
  const { locale, dict } = useI18n();
  const portalRef = useRef<HTMLDivElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = slug !== null;
  const project = slug !== null ? getProjectBySlug(slug) : undefined;
  const flags = project !== undefined ? getDossierRenderFlags(project) : null;

  const currentIdx = project !== undefined ? PROJECTS.findIndex((p) => p.slug === project.slug) : -1;
  const nextProject =
    currentIdx >= 0 && PROJECTS.length > 1
      ? PROJECTS[(currentIdx + 1) % PROJECTS.length]
      : undefined;

  useEffect(() => {
    if (!isOpen) return;

    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseScroll();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || portalRef.current === null) return;
      const focusable = portalRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (first === undefined || last === undefined) return;

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      resumeScroll();
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (scrollAreaRef.current !== null) {
      scrollAreaRef.current.scrollTop = 0;
    }
  }, [slug]);

  if (!isOpen) return null;

  return (
    <div
      ref={portalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="case-study-title"
      className={styles.portal}
      data-reduced={reducedMotion ? 'true' : 'false'}
    >
          <div className={styles.topBar}>
            <div className={styles.barMeta}>
              <span>
                {currentIdx >= 0 ? String(currentIdx + 1).padStart(2, '0') : '--'} /{' '}
                {String(PROJECTS.length).padStart(2, '0')}
              </span>
              <span className={styles.escHint}>{dict.caseStudy.escHint}</span>
            </div>

            <MagneticButton
              className={styles.closeBtn}
              strength={0.24}
              onClick={onClose}
            >
              {dict.caseStudy.closeLabel} ✕
            </MagneticButton>
          </div>

          <div ref={scrollAreaRef} className={styles.scrollArea} data-lenis-prevent>
            <div className={styles.container}>
              {project === undefined || flags === null ? (
                <header className={styles.heroHeader}>
                  <h2 id="case-study-title" className={styles.title}>
                    {dict.caseStudy.notFoundTitle}
                  </h2>
                  <p className={styles.leadProse}>{dict.caseStudy.notFoundBody}</p>
                </header>
              ) : (
                <>
                  <header className={styles.heroHeader}>
                    <h2 id="case-study-title" className={styles.title}>
                      {project.title}
                    </h2>
                    <span className={styles.category}>{project.category[locale]}</span>
                    <p className={styles.leadProse}>{project.summary[locale]}</p>

                    {flags.hasYearOrRole ? (
                      <div className={styles.metaGrid}>
                        {project.year !== undefined ? (
                          <div className={styles.metaCell}>
                            <span className={styles.label}>{dict.caseStudy.yearLabel}</span>
                            <span>{project.year}</span>
                          </div>
                        ) : null}
                        {project.role !== undefined ? (
                          <div className={styles.metaCell}>
                            <span className={styles.label}>{dict.caseStudy.roleLabel}</span>
                            <span>{project.role[locale]}</span>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </header>

                  {project.visualKind === 'interactive-bodega' ? (
                    <div className={styles.darkStageFrame}>
                      <BodegaInsideDiagram />
                    </div>
                  ) : null}

                  {project.visualKind === 'interactive-campus' &&
                  project.architecture !== undefined ? (
                    <CampusWorkbench modules={project.architecture.modules} />
                  ) : null}

                  {project.slug === 'bonco' ? (
                    <div className={styles.darkStageFrame}>
                      <BoncoInsideFlow />
                    </div>
                  ) : null}

                  {flags.hasGallery ? (
                    <section className={styles.splitGrid}>
                      <h3 className={styles.sectionHeading}>{dict.caseStudy.galleryLabel}</h3>
                      <div>
                        {project.gallery.map((item) => {
                          const resolveAsset = (p: string) =>
                            p.startsWith('/') ? `${import.meta.env.BASE_URL}${p.slice(1)}` : p;
                          return (
                            <figure key={item.src} className={styles.galleryFigure}>
                              <picture>
                                {item.mobileAvifSrc !== undefined ? (
                                  <source
                                    media="(max-width: 680px)"
                                    type="image/avif"
                                    srcSet={resolveAsset(item.mobileAvifSrc)}
                                  />
                                ) : null}
                                {item.mobileSrc !== undefined ? (
                                  <source
                                    media="(max-width: 680px)"
                                    type="image/webp"
                                    srcSet={resolveAsset(item.mobileSrc)}
                                  />
                                ) : null}
                                {item.avifSrc !== undefined ? (
                                  <source
                                    type="image/avif"
                                    srcSet={resolveAsset(item.avifSrc)}
                                  />
                                ) : null}
                                <img
                                  src={resolveAsset(item.src)}
                                  alt={item.alt[locale]}
                                  width={item.width}
                                  height={item.height}
                                  loading="lazy"
                                  decoding="async"
                                  className={styles.galleryImg}
                                />
                              </picture>
                              {item.caption !== undefined ? (
                                <figcaption className={styles.galleryCaption}>
                                  {item.caption[locale]}
                                </figcaption>
                              ) : null}
                            </figure>
                          );
                        })}
                      </div>
                    </section>
                  ) : null}

                  {flags.hasScope && project.scope !== undefined ? (
                    <section className={styles.splitGrid}>
                      <h3 className={styles.sectionHeading}>{dict.caseStudy.scopeLabel}</h3>
                      <p className={styles.prose}>{project.scope[locale]}</p>
                    </section>
                  ) : null}

                  {flags.hasArchitecture && project.architecture !== undefined ? (
                    <section className={styles.splitGrid}>
                      <h3 className={styles.sectionHeading}>
                        {dict.caseStudy.architectureLabel}
                      </h3>
                      <div className={styles.moduleList}>
                        <p className={styles.prose}>{project.architecture.overview[locale]}</p>
                        {project.architecture.modules.map((mod) => (
                          <div key={mod.path} className={styles.moduleRow}>
                            <code className={styles.modulePath}>{mod.path}</code>
                            <span className={styles.prose}>{mod.responsibility[locale]}</span>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {flags.hasEngineeringDecisions &&
                  project.engineeringDecisions !== undefined ? (
                    <section className={styles.splitGrid}>
                      <h3 className={styles.sectionHeading}>{dict.caseStudy.decisionsLabel}</h3>
                      <div className={styles.decisionList}>
                        {project.engineeringDecisions.map((decision) => (
                          <div key={decision.title.es} className={styles.decisionCard}>
                            <h4 className={styles.decisionTitle}>{decision.title[locale]}</h4>
                            <p className={styles.prose}>{decision.detail[locale]}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  <section className={styles.splitGrid}>
                    <h3 className={styles.sectionHeading}>{dict.caseStudy.stackLabel}</h3>
                    <ul className={styles.stackRow}>
                      {project.stack.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </section>

                  {flags.hasLinks && project.links !== undefined ? (
                    <section className={styles.splitGrid}>
                      <h3 className={styles.sectionHeading}>{dict.caseStudy.linksLabel}</h3>
                      <div className={styles.linksRow}>
                        {project.links.live !== undefined ? (
                          <a
                            href={project.links.live}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.externalLink}
                          >
                            {dict.caseStudy.liveLinkLabel} ↗
                          </a>
                        ) : null}
                        {project.links.repository !== undefined ? (
                          <a
                            href={project.links.repository}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={styles.externalLink}
                          >
                            {dict.caseStudy.repositoryLinkLabel} ↗
                          </a>
                        ) : null}
                      </div>
                    </section>
                  ) : null}

                  {nextProject !== undefined ? (
                    <div className={styles.nextBanner}>
                      <span className={styles.label}>{dict.caseStudy.nextWorkLabel}</span>
                      <MagneticButton
                        className={styles.nextBtn}
                        strength={0.25}
                        onClick={() => {
                          onOpenWork(nextProject.slug);
                        }}
                      >
                        <span>{nextProject.title}</span>
                        <span aria-hidden="true">→</span>
                      </MagneticButton>
                    </div>
                  ) : null}
                </>
              )}
            </div>
          </div>
        </div>
  );
}
