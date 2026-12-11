import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { getProjectBySlug } from '../../content/projects.ts';
import { getDossierRenderFlags } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import { projectMomentum, rubberband } from '../../motion/physics.ts';
import { pauseScroll, resumeScroll } from '../../motion/scrollRuntime.ts';
import { CampusInteractiveArtifact } from './CampusInteractiveArtifact.tsx';
import styles from './CaseStudySheet.module.css';

interface CaseStudySheetProps {
  readonly slug: string | null;
  readonly reducedMotion: boolean;
  readonly onClose: () => void;
}

interface DragTracker {
  active: boolean;
  pointerId: number;
  startY: number;
  lastY: number;
  lastTime: number;
  velocityY: number;
}

export function CaseStudySheet({ slug, reducedMotion, onClose }: CaseStudySheetProps) {
  const { locale, dict } = useI18n();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const dragRef = useRef<DragTracker>({
    active: false,
    pointerId: -1,
    startY: 0,
    lastY: 0,
    lastTime: 0,
    velocityY: 0,
  });

  const isOpen = slug !== null;
  const project = slug !== null ? getProjectBySlug(slug) : undefined;
  const flags = project !== undefined ? getDossierRenderFlags(project) : null;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    pauseScroll();

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 50);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || sheetRef.current === null) return;
      const focusable = sheetRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;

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
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      resumeScroll();
      previousFocusRef.current?.focus();
    };
  }, [isOpen, onClose]);

  const handleDragStart = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    if (event.target instanceof Element && event.target.closest('button') !== null) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    const now = performance.now();
    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startY: event.clientY,
      lastY: event.clientY,
      lastTime: now,
      velocityY: 0,
    };
  };

  const handleDragMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const tracker = dragRef.current;
    if (!tracker.active || tracker.pointerId !== event.pointerId) return;

    const now = performance.now();
    const dtMs = Math.max(now - tracker.lastTime, 1);
    const instantVel = ((event.clientY - tracker.lastY) / dtMs) * 1000;
    tracker.velocityY = tracker.velocityY * 0.4 + instantVel * 0.6;
    tracker.lastY = event.clientY;
    tracker.lastTime = now;

    const rawDelta = event.clientY - tracker.startY;
    const dampedOffset = rawDelta < 0 ? rubberband(rawDelta, 240, 0.55) : rawDelta;
    setDragOffsetY(dampedOffset);
  };

  const handleDragEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    const tracker = dragRef.current;
    if (!tracker.active || tracker.pointerId !== event.pointerId) return;

    tracker.active = false;
    setIsDragging(false);
    const projectedY = dragOffsetY + projectMomentum(tracker.velocityY, 0.996);
    setDragOffsetY(0);

    if (dragOffsetY >= 130 || (tracker.velocityY > 180 && projectedY >= 240)) {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen ? (
        <motion.div
          key="case-study-backdrop"
          className={styles.backdrop}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.16 : 0.24, ease: [0.23, 1, 0.32, 1] }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
            className={styles.sheet}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 48 }}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { opacity: 1, y: dragOffsetY }
            }
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 64 }}
            transition={
              isDragging
                ? { duration: 0 }
                : { type: 'spring', bounce: 0, duration: 0.42 }
            }
          >
            <div
              className={styles.dragHeader}
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragEnd}
            >
              <span className={styles.handleWrap}>
                <span aria-hidden="true" className={styles.handleBar} />
                <span className={styles.dragHint}>{dict.caseStudy.dragHint}</span>
              </span>

              <button
                ref={closeBtnRef}
                type="button"
                className={styles.closeBtn}
                onClick={onClose}
              >
                {dict.caseStudy.closeLabel}
              </button>
            </div>

            <div className={styles.scrollBody}>
              {project === undefined || flags === null ? (
                <div className={styles.titleGroup}>
                  <h2 id="case-study-title" className={styles.title}>
                    {dict.caseStudy.notFoundTitle}
                  </h2>
                  <p className={styles.prose}>{dict.caseStudy.notFoundBody}</p>
                </div>
              ) : (
                <>
                  <header className={styles.titleGroup}>
                    <h2 id="case-study-title" className={styles.title}>
                      {project.title}
                    </h2>
                    <span className={styles.category}>{project.category[locale]}</span>

                    {flags.hasYearOrRole ? (
                      <div className={styles.metaGrid}>
                        {project.year !== undefined ? (
                          <div className={styles.metaCell}>
                            <span className={styles.metaLabel}>{dict.caseStudy.yearLabel}</span>
                            <span className={styles.metaValue}>{project.year}</span>
                          </div>
                        ) : null}
                        {project.role !== undefined ? (
                          <div className={styles.metaCell}>
                            <span className={styles.metaLabel}>{dict.caseStudy.roleLabel}</span>
                            <span className={styles.metaValue}>{project.role[locale]}</span>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </header>

                  <section className={styles.section}>
                    <span className={styles.sectionLabel}>{dict.caseStudy.summaryLabel}</span>
                    <p className={styles.prose}>{project.summary[locale]}</p>
                  </section>

                  {project.visualKind === 'interactive-campus' &&
                  project.architecture !== undefined ? (
                    <section className={styles.section}>
                      <CampusInteractiveArtifact modules={project.architecture.modules} />
                    </section>
                  ) : null}

                  {flags.hasScope && project.scope !== undefined ? (
                    <section className={styles.section}>
                      <span className={styles.sectionLabel}>{dict.caseStudy.scopeLabel}</span>
                      <p className={styles.prose}>{project.scope[locale]}</p>
                    </section>
                  ) : null}

                  {flags.hasArchitecture && project.architecture !== undefined ? (
                    <section className={styles.section}>
                      <span className={styles.sectionLabel}>
                        {dict.caseStudy.architectureLabel}
                      </span>
                      <p className={styles.prose}>{project.architecture.overview[locale]}</p>
                      <ul className={styles.moduleList}>
                        {project.architecture.modules.map((mod) => (
                          <li key={mod.path} className={styles.moduleItem}>
                            <code className={styles.modulePath}>{mod.path}</code>
                            <span className={styles.prose}>{mod.responsibility[locale]}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {flags.hasEngineeringDecisions &&
                  project.engineeringDecisions !== undefined ? (
                    <section className={styles.section}>
                      <span className={styles.sectionLabel}>
                        {dict.caseStudy.decisionsLabel}
                      </span>
                      <div className={styles.decisionList}>
                        {project.engineeringDecisions.map((decision) => (
                          <div key={decision.title.es} className={styles.decisionItem}>
                            <h3 className={styles.decisionTitle}>{decision.title[locale]}</h3>
                            <p className={styles.prose}>{decision.detail[locale]}</p>
                          </div>
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {flags.hasGallery ? (
                    <section className={styles.section}>
                      <span className={styles.sectionLabel}>{dict.caseStudy.galleryLabel}</span>
                      {project.gallery.map((item) => (
                        <figure key={item.src} className={styles.galleryFigure}>
                          <img
                            src={item.src}
                            alt={item.alt[locale]}
                            width={item.width}
                            height={item.height}
                            className={styles.galleryImg}
                          />
                          {item.caption !== undefined ? (
                            <figcaption className={styles.galleryCaption}>
                              {item.caption[locale]}
                            </figcaption>
                          ) : null}
                        </figure>
                      ))}
                    </section>
                  ) : null}

                  {flags.hasStack ? (
                    <section className={styles.section}>
                      <span className={styles.sectionLabel}>{dict.caseStudy.stackLabel}</span>
                      <ul className={styles.stackTags}>
                        {project.stack.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>
                    </section>
                  ) : null}

                  {flags.hasLinks && project.links !== undefined ? (
                    <section className={styles.section}>
                      <span className={styles.sectionLabel}>{dict.caseStudy.linksLabel}</span>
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
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
