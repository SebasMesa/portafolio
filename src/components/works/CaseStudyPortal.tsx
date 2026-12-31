import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { PROJECTS, getProjectBySlug } from '../../content/projects.ts';
import { getDossierRenderFlags } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import { pauseScroll, resumeScroll } from '../../motion/scrollRuntime.ts';
import { MagneticButton } from '../ui/MagneticButton.tsx';
import { BoncoBlueprintStage } from './BoncoBlueprintStage.tsx';
import { BodegaFlow } from './BodegaFlow.tsx';
import { CampusWorkbench } from './CampusWorkbench.tsx';
import { resolveAsset } from './assets.ts';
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

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="case-study-portal"
          ref={portalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          className={styles.portal}
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 }
          }
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 }
          }
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { clipPath: 'inset(100% 0% 0% 0%)', opacity: 1 }
          }
          transition={
            reducedMotion
              ? { duration: 0.18, ease: 'easeOut' }
              : { duration: 0.56, ease: [0.32, 0.72, 0, 1] }
          }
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
                    <span className={styles.category}>
                      {project.category[locale]}
                      {project.status !== undefined ? ` / ${project.status[locale]}` : ''}
                    </span>
                    <p className={styles.leadProse}>{project.summary[locale]}</p>

                    {project.links?.live !== undefined ? (
                      <div className={styles.heroActions}>
                        <a
                          href={project.links.live}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.primaryLink}
                        >
                          {project.slug === 'bodega'
                            ? dict.caseStudy.tryDemoLabel
                            : dict.caseStudy.liveLinkLabel}{' '}
                          <span aria-hidden="true">↗</span>
                        </a>
                      </div>
                    ) : null}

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

                  {project.preview !== undefined ? (
                    <figure className={styles.heroMedia}>
                      <img
                        src={resolveAsset(project.preview.src)}
                        alt={project.preview.alt[locale]}
                        width={project.preview.width}
                        height={project.preview.height}
                        className={styles.heroImg}
                        decoding="async"
                      />
                      {project.preview.mobileSrc !== undefined ? (
                        <img
                          src={resolveAsset(project.preview.mobileSrc)}
                          alt={dict.caseStudy.mobileViewLabel}
                          width={640}
                          height={1385}
                          className={styles.heroPhone}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : null}
                    </figure>
                  ) : null}

                  {project.visualKind === 'interactive-bodega' ? <BodegaFlow /> : null}

                  {project.visualKind === 'interactive-campus' &&
                  project.architecture !== undefined ? (
                    <CampusWorkbench modules={project.architecture.modules} />
                  ) : null}

                  {project.slug === 'bonco' ? <BoncoBlueprintStage /> : null}

                  {flags.hasGallery ? (
                    <section className={styles.splitGrid}>
                      <h3 className={styles.sectionHeading}>{dict.caseStudy.galleryLabel}</h3>
                      <div>
                        {project.gallery.map((item) => {
                          const resolvedSrc = resolveAsset(item.src);
                          return (
                            <figure key={item.src} className={styles.galleryFigure}>
                              <img
                                src={resolvedSrc}
                                alt={item.alt[locale]}
                                width={item.width}
                                height={item.height}
                                className={styles.galleryImg}
                                loading="lazy"
                                decoding="async"
                              />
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
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
