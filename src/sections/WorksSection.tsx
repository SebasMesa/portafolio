import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { ProjectPreview } from '../components/works/ProjectPreview.tsx';
import { PROJECTS } from '../content/projects.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { setHoverMoodOverride } from '../motion/atmosphereStore.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './WorksSection.module.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Lista editorial de proyectos, sin tarjetas:
 * - Computador: al pasar el cursor por un proyecto, su pantalla real flota junto al cursor
 *   y la escultura toma el color del proyecto.
 * - Celular y teclado: la pantalla aparece dentro de la fila, debajo del texto.
 */
export function WorksSection({ sectionId, reducedMotion, onOpenWork }: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const floatRef = useRef<HTMLDivElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);
  // La columna de pantallas flotantes solo existe con mouse: en celular no se descargan esas imágenes.
  const [canHover, setCanHover] = useState<boolean>(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 961px)');
    const sync = () => {
      setCanHover(mq.matches);
    };
    sync();
    mq.addEventListener('change', sync);
    return () => {
      mq.removeEventListener('change', sync);
    };
  }, []);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (root === null || reducedMotion) return;
      ScrollTrigger.create({
        trigger: root,
        start: 'top 85%',
        once: true,
        onEnter: () => {
          setHeadingVisible(true);
        },
      });
    },
    { scope: rootRef, dependencies: [reducedMotion] },
  );

  // La pantalla flotante se inclina apenas hacia el cursor, sin re-render de React.
  useEffect(() => {
    const root = rootRef.current;
    const el = floatRef.current;
    if (root === null || el === null || reducedMotion || !canHover) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const onMove = (event: PointerEvent) => {
      tx = (event.clientX / window.innerWidth - 0.5) * 2;
      ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.transform = `translate3d(${(x * 14).toFixed(2)}px, ${(y * 10).toFixed(2)}px, 0) rotate(${(x * 1.2).toFixed(3)}deg)`;
    };
    root.addEventListener('pointermove', onMove, { passive: true });
    gsap.ticker.add(tick);
    return () => {
      root.removeEventListener('pointermove', onMove);
      gsap.ticker.remove(tick);
    };
  }, [reducedMotion, canHover]);

  const hoverProject = (slug: string | null) => {
    setHoveredSlug(slug);
    const mood = slug === null ? null : (PROJECTS.find((p) => p.slug === slug)?.opticalMood ?? null);
    setHoverMoodOverride(mood);
  };

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="works-heading"
      className={styles.works}
      onPointerLeave={() => {
        hoverProject(null);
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

        <div className={styles.body}>
        <ul className={styles.ledger}>
          {PROJECTS.map((project) => {
            const isDimmed = hoveredSlug !== null && hoveredSlug !== project.slug;
            const live = project.links?.live;
            const liveLabel = project.slug === 'bodega' ? dict.works.tryDemo : dict.works.visitLive;
            return (
              <li
                key={project.slug}
                className={styles.row}
                data-dimmed={isDimmed ? 'true' : 'false'}
                onPointerEnter={(event) => {
                  if (event.pointerType === 'mouse') hoverProject(project.slug);
                }}
                onFocus={() => {
                  hoverProject(project.slug);
                }}
              >
                <div className={styles.rowText}>
                  <h3 className={styles.titleLine}>
                    <button
                      type="button"
                      className={styles.titleButton}
                      data-cursor="open"
                      onClick={() => {
                        onOpenWork(project.slug);
                      }}
                    >
                      {project.title}
                    </button>
                  </h3>
                  <p className={styles.meta}>
                    <span>{project.category[locale]}</span>
                    {project.status !== undefined ? (
                      <span className={styles.status}>{project.status[locale]}</span>
                    ) : null}
                  </p>
                  <p className={styles.line}>{project.line[locale]}</p>

                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.caseButton}
                      onClick={() => {
                        onOpenWork(project.slug);
                      }}
                      aria-label={`${dict.works.openCaseStudy}: ${project.title}`}
                    >
                      {dict.works.openCaseStudy}
                    </button>
                    {live !== undefined ? (
                      <a
                        href={live}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={project.slug === 'bodega' ? styles.demoLink : styles.liveLink}
                        data-cursor="visit"
                      >
                        {liveLabel} <span aria-hidden="true">↗</span>
                      </a>
                    ) : null}
                  </div>
                </div>

                <button
                  type="button"
                  tabIndex={-1}
                  aria-hidden="true"
                  className={styles.inlinePreview}
                  data-tall={project.preview?.mobileSrc !== undefined ? 'true' : 'false'}
                  onClick={() => {
                    onOpenWork(project.slug);
                  }}
                >
                  <ProjectPreview project={project} locale={locale} variant="inline" />
                </button>
              </li>
            );
          })}
        </ul>

          {canHover ? (
          <div className={styles.stage} aria-hidden="true">
            <div ref={floatRef} className={styles.float}>
              {PROJECTS.map((project) => (
                <div
                  key={project.slug}
                  className={styles.floatFrame}
                  data-active={hoveredSlug === project.slug ? 'true' : 'false'}
                >
                  <ProjectPreview project={project} locale={locale} variant="float" loading="eager" />
                </div>
              ))}
            </div>
          </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
