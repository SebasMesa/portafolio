import { useEffect, useRef, type RefObject } from 'react';
import { AUTHOR_PROFILE } from '../../content/about.ts';
import type { ProjectRecord } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import {
  setHoverMoodOverride,
  useAtmosphere,
} from '../../motion/atmosphereStore.ts';
import { pauseScroll, resumeScroll, scrollToSection } from '../../motion/scrollRuntime.ts';
import type { SectionMeta } from '../../sections/registry.schema.ts';
import styles from './IndexPanel.module.css';

interface IndexPanelProps {
  readonly open: boolean;
  readonly sections: readonly SectionMeta[];
  readonly projects: readonly ProjectRecord[];
  readonly reducedMotion: boolean;
  readonly onClose: () => void;
  readonly onOpenWork: (slug: string) => void;
  readonly returnFocusRef: RefObject<HTMLButtonElement | null>;
}

/**
 * Panel Índice escalable:
 * - Hoja completa en celular (< 900 px) y panel derecho de 480 px en computador (>= 900 px).
 * - Grupo "Secciones" y grupo "Proyectos" en tipografía grande, con ubicación actual marcada.
 * - Al enfocar/hover un proyecto, la escultura 3D adopta su ambiente.
 * - Foco atrapado, Escape cierra, devuelve el foco al botón Índice, scroll interno si crece.
 */
export function IndexPanel({
  open,
  sections,
  projects,
  reducedMotion,
  onClose,
  onOpenWork,
  returnFocusRef,
}: IndexPanelProps) {
  const { locale, dict } = useI18n();
  const { activeSectionId } = useAtmosphere();
  const panelRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const triggerEl = returnFocusRef.current;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    pauseScroll();

    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || panelRef.current === null) return;
      const focusable = panelRef.current.querySelectorAll<HTMLElement>(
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
      window.cancelAnimationFrame(focusTimer);
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      setHoverMoodOverride(null);
      resumeScroll();
      triggerEl?.focus();
    };
  }, [open, onClose, returnFocusRef]);

  if (!open) return null;

  const whatsappHref = `https://wa.me/${AUTHOR_PROFILE.whatsappNumber}?text=${encodeURIComponent(dict.hero.whatsappDefaultMessage)}`;

  return (
    <div
      className={styles.overlay}
      data-reduced={reducedMotion ? 'true' : 'false'}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={panelRef}
        id="site-index-panel"
        role="dialog"
        aria-modal="true"
        aria-label={dict.nav.indexTitle}
        className={styles.panel}
        data-lenis-prevent
      >
        <div className={styles.topBar}>
          <span className={styles.panelTitle}>{dict.nav.indexTitle}</span>
          <button
            ref={closeBtnRef}
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
          >
            <span>{dict.nav.closeIndex}</span>
            <span aria-hidden="true">✕</span>
          </button>
        </div>

        <div className={styles.scrollBody}>
          <nav aria-label={dict.nav.sectionsGroup} className={styles.group}>
            <h2 className={styles.groupHeading}>{dict.nav.sectionsGroup}</h2>
            <ol className={styles.list}>
              {sections.map((section) => {
                const isCurrent = section.id === activeSectionId;
                return (
                  <li key={section.id} className={styles.item}>
                    <button
                      type="button"
                      className={styles.rowBtn}
                      aria-current={isCurrent ? 'location' : undefined}
                      data-current={isCurrent ? 'true' : 'false'}
                      onClick={() => {
                        onClose();
                        window.requestAnimationFrame(() => {
                          scrollToSection(section.id, reducedMotion);
                        });
                      }}
                    >
                      <span className={styles.rowIdx}>{section.index}</span>
                      <span className={styles.rowLabel}>{section.navLabel[locale]}</span>
                      {isCurrent ? (
                        <span className={styles.currentDot} aria-hidden="true" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ol>
          </nav>

          <nav aria-label={dict.nav.projectsGroup} className={styles.group}>
            <h2 className={styles.groupHeading}>{dict.nav.projectsGroup}</h2>
            <ol className={styles.list}>
              {projects.map((project, idx) => (
                <li key={project.slug} className={styles.item}>
                  <button
                    type="button"
                    className={styles.rowBtn}
                    onPointerEnter={() => {
                      setHoverMoodOverride(project.opticalMood);
                    }}
                    onFocus={() => {
                      setHoverMoodOverride(project.opticalMood);
                    }}
                    onBlur={() => {
                      setHoverMoodOverride(null);
                    }}
                    onClick={() => {
                      onClose();
                      onOpenWork(project.slug);
                    }}
                  >
                    <span className={styles.rowIdx}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.projectGroupText}>
                      <span className={styles.rowLabel}>{project.title}</span>
                      <span className={styles.rowSub}>{project.category[locale]}</span>
                    </span>
                    <span aria-hidden="true" className={styles.rowArrow}>
                      ↗
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <footer className={styles.contactsBar}>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.contactLinkPrimary}
          >
            {dict.hero.whatsappCta} ↗
          </a>
          <div className={styles.secondaryContacts}>
            <a href={`mailto:${AUTHOR_PROFILE.email}`} className={styles.contactLink}>
              {AUTHOR_PROFILE.email}
            </a>
            <a
              href={AUTHOR_PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.contactLink}
            >
              GitHub ({AUTHOR_PROFILE.githubHandle}) ↗
            </a>
          </div>
        </footer>
      </div>
    </div>
  );
}
