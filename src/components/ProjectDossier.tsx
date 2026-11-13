import { useEffect, useRef } from 'react';
import { getProjectBySlug } from '../content/projects.ts';
import { getDossierRenderFlags } from '../content/projects.schema.ts';
import { useI18n } from '../i18n/i18nContext.ts';
import styles from './ProjectDossier.module.css';

interface ProjectDossierProps {
  readonly slug: string;
  readonly reducedMotion: boolean;
  readonly onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return nodes.filter((el) => el.offsetParent !== null || el === document.activeElement);
}

/**
 * Expediente arquitectonico en piedra caliza opaca (--color-stone-elevated),
 * cargado en diferido con trampa completa de teclado, scroll aislado y cero placeholders.
 */
export default function ProjectDossier({
  slug,
  reducedMotion,
  onClose,
}: ProjectDossierProps) {
  const { locale, dict } = useI18n();
  const panelRef = useRef<HTMLElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const pressedBackdropRef = useRef<boolean>(false);

  const project = getProjectBySlug(slug);

  useEffect(() => {
    const closeBtn = closeButtonRef.current;
    if (closeBtn) {
      closeBtn.focus();
    } else {
      panelRef.current?.focus();
    }
  }, [slug]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;

      const panel = panelRef.current;
      if (!panel) return;

      const focusables = getFocusableElements(panel);
      if (focusables.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;

      const active = document.activeElement;
      const isInside = active instanceof Node && panel.contains(active);

      if (event.shiftKey) {
        if (!isInside || active === first || active === panel) {
          event.preventDefault();
          last.focus();
        }
      } else if (!isInside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => {
      document.removeEventListener('keydown', onKeyDown, true);
    };
  }, [onClose]);

  const panelClassName = reducedMotion
    ? `${styles['panel'] ?? ''} ${styles['panelReduced'] ?? ''}`
    : styles['panel'];

  const renderFlags = project ? getDossierRenderFlags(project) : null;

  return (
    <div
      className={styles['backdrop']}
      data-testid="dossier-backdrop"
      onPointerDown={(event) => {
        pressedBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedBackdropRef.current && event.target === event.currentTarget) {
          onClose();
        }
        pressedBackdropRef.current = false;
      }}
    >
      <article
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="dossier-title"
        data-lenis-prevent
        tabIndex={-1}
        data-testid="project-dossier"
        data-project-slug={slug}
        className={panelClassName}
      >
        <div className={styles['topBar']}>
          <p className={`${styles['eyebrow'] ?? ''} tabular-nums`}>
            {project
              ? project.featured
                ? dict.dossier.featuredTag
                : dict.dossier.modularTag
              : dict.dossier.modularTag}
          </p>
          <button
            ref={closeButtonRef}
            type="button"
            className={styles['closeButton']}
            data-testid="dossier-close-top"
            onClick={onClose}
          >
            <span aria-hidden="true">←</span>
            <span>{dict.dossier.closeLabel}</span>
          </button>
        </div>

        <div className={styles['content']}>
          {project && renderFlags ? (
            <>
              <header className={styles['headerBlock']}>
                <p className={styles['categoryLine']}>{project.category[locale]}</p>
                <h1 id="dossier-title" className={styles['title']}>
                  {project.title}
                </h1>

                {renderFlags.hasYearOrRole ? (
                  <dl className={styles['metaGrid']}>
                    {project.year !== undefined ? (
                      <div className={styles['metaPair']}>
                        <dt className={styles['metaTerm']}>{dict.dossier.yearLabel}</dt>
                        <dd className={`${styles['metaVal'] ?? ''} tabular-nums`}>{project.year}</dd>
                      </div>
                    ) : null}
                    {project.role !== undefined ? (
                      <div className={styles['metaPair']}>
                        <dt className={styles['metaTerm']}>{dict.dossier.roleLabel}</dt>
                        <dd className={styles['metaVal']}>{project.role[locale]}</dd>
                      </div>
                    ) : null}
                  </dl>
                ) : null}

                <p className={styles['leadProse']}>{project.summary[locale]}</p>
              </header>

              {renderFlags.hasScope && project.scope !== undefined ? (
                <section className={styles['sectionBlock']} aria-labelledby="dossier-scope-heading">
                  <h2 id="dossier-scope-heading" className={styles['sectionHeading']}>
                    {dict.dossier.scopeLabel}
                  </h2>
                  <p className={styles['prose']}>{project.scope[locale]}</p>
                </section>
              ) : null}

              {renderFlags.hasGallery ? (
                <section
                  className={styles['sectionBlock']}
                  aria-labelledby="dossier-gallery-heading"
                >
                  <h2 id="dossier-gallery-heading" className={styles['sectionHeading']}>
                    {dict.dossier.galleryLabel}
                  </h2>
                  <div className={styles['galleryList']}>
                    {project.gallery.map((item) => (
                      <figure key={item.src} className={styles['figureFrame']}>
                        <img
                          src={item.src}
                          alt={item.alt[locale]}
                          width={item.width}
                          height={item.height}
                          decoding="async"
                          className={styles['figureImg']}
                        />
                        {item.caption !== undefined ? (
                          <figcaption className={styles['figureCaption']}>
                            {item.caption[locale]}
                          </figcaption>
                        ) : null}
                      </figure>
                    ))}
                  </div>
                </section>
              ) : null}

              {renderFlags.hasArchitecture && project.architecture !== undefined ? (
                <section
                  className={styles['sectionBlock']}
                  aria-labelledby="dossier-arch-heading"
                >
                  <h2 id="dossier-arch-heading" className={styles['sectionHeading']}>
                    {dict.dossier.architectureLabel}
                  </h2>
                  <p className={styles['prose']}>{project.architecture.overview[locale]}</p>
                  <dl className={styles['moduleList']}>
                    {project.architecture.modules.map((mod) => (
                      <div key={mod.path} className={styles['moduleRow']}>
                        <dt className={styles['modulePath']}>{mod.path}</dt>
                        <dd className={styles['moduleDesc']}>{mod.responsibility[locale]}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : null}

              {renderFlags.hasEngineeringDecisions && project.engineeringDecisions !== undefined ? (
                <section
                  className={styles['sectionBlock']}
                  aria-labelledby="dossier-decisions-heading"
                >
                  <h2 id="dossier-decisions-heading" className={styles['sectionHeading']}>
                    {dict.dossier.decisionsLabel}
                  </h2>
                  <ol className={styles['decisionList']}>
                    {project.engineeringDecisions.map((decision, idx) => (
                      <li key={decision.title.en} className={styles['decisionCard']}>
                        <div className={styles['decisionHeader']}>
                          <span className={`${styles['decisionIndex'] ?? ''} tabular-nums`}>
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <h3 className={styles['decisionTitle']}>{decision.title[locale]}</h3>
                        </div>
                        <p className={styles['prose']}>{decision.detail[locale]}</p>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : null}

              {renderFlags.hasStack ? (
                <section
                  className={styles['sectionBlock']}
                  aria-labelledby="dossier-stack-heading"
                >
                  <h2 id="dossier-stack-heading" className={styles['sectionHeading']}>
                    {dict.dossier.stackLabel}
                  </h2>
                  <ul className={styles['stackList']}>
                    {project.stack.map((tech) => (
                      <li key={tech} className={styles['stackItem']}>
                        {tech}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}

              {renderFlags.hasLinks && project.links !== undefined ? (
                <section
                  className={styles['sectionBlock']}
                  aria-labelledby="dossier-links-heading"
                >
                  <h2 id="dossier-links-heading" className={styles['sectionHeading']}>
                    {dict.dossier.linksLabel}
                  </h2>
                  <div className={styles['linksRow']}>
                    {project.links.live !== undefined ? (
                      <a
                        href={project.links.live}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-testid="dossier-live-link"
                        className={styles['externalPrimary']}
                      >
                        {dict.dossier.liveLinkLabel} ↗
                      </a>
                    ) : null}
                    {project.links.repository !== undefined ? (
                      <a
                        href={project.links.repository}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles['externalSecondary']}
                      >
                        {dict.dossier.repositoryLinkLabel} ↗
                      </a>
                    ) : null}
                  </div>
                </section>
              ) : null}
            </>
          ) : (
            <header className={styles['headerBlock']}>
              <h1 id="dossier-title" className={styles['title']}>
                {dict.dossier.notFoundTitle}
              </h1>
              <p className={styles['prose']}>{dict.dossier.notFoundBody}</p>
            </header>
          )}

          <div className={styles['footerBar']}>
            <button
              type="button"
              className={styles['closeButton']}
              data-testid="dossier-close-bottom"
              onClick={onClose}
            >
              <span aria-hidden="true">←</span>
              <span>{dict.dossier.closeLabel}</span>
            </button>
          </div>
        </div>
      </article>
    </div>
  );
}
