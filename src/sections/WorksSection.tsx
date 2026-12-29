import { useRef, useState, useSyncExternalStore } from 'react';
import { useGSAP } from '@gsap/react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { KineticHeadline } from '../components/ui/KineticHeadline.tsx';
import { TwoSidedPiece } from '../components/ui/TwoSidedPiece.tsx';
import type { PieceFace } from '../components/ui/FlipSwitch.tsx';
import { BodegaInsideDiagram } from '../components/works/BodegaInsideDiagram.tsx';
import { BodegaOutsideFace } from '../components/works/BodegaOutsideFace.tsx';
import { BoncoInsideFlow } from '../components/works/BoncoInsideFlow.tsx';
import { BoncoOutsideFace } from '../components/works/BoncoOutsideFace.tsx';
import { CampusWorkbench } from '../components/works/CampusWorkbench.tsx';
import { PROJECTS } from '../content/projects.ts';
import type { ProjectRecord } from '../content/projects.schema.ts';
import { useI18n } from '../i18n/useI18n.ts';
import { setHoverMoodOverride } from '../motion/atmosphereStore.ts';
import type { SectionComponentProps } from './sectionTypes.ts';
import styles from './WorksSection.module.css';

gsap.registerPlugin(ScrollTrigger);

function readInitialFaceFromUrl(): PieceFace {
  if (typeof window === 'undefined') return 'outside';
  const cara = new URLSearchParams(window.location.search).get('cara');
  return cara === 'dentro' || cara === 'inside' ? 'inside' : 'outside';
}

/**
 * Sección Proyectos v2:
 * Tres piezas anchas de dos caras, una debajo de otra (Bodega -> Bonco -> Campus).
 * Por fuera: lo que usa la gente. Por dentro: cómo funciona.
 * Al voltear la pieza centrada, la escultura del fondo muestra su malla (`uInside`).
 */
export function WorksSection({
  sectionId,
  reducedMotion,
  onOpenWork,
}: SectionComponentProps) {
  const { locale, dict } = useI18n();
  const rootRef = useRef<HTMLElement | null>(null);
  const [headingVisible, setHeadingVisible] = useState<boolean>(reducedMotion);

  const urlInitialFace = useSyncExternalStore<PieceFace>(
    () => () => {},
    readInitialFaceFromUrl,
    () => 'outside',
  );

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

  const renderProjectFaces = (project: ProjectRecord) => {
    const openDetails = () => {
      onOpenWork(project.slug);
    };

    if (project.slug === 'bodega') {
      return {
        outside: (
          <BodegaOutsideFace
            demoUrl={project.links?.live ?? 'https://sebasmesa.github.io/demo-repuestos/'}
            onOpenCaseStudy={openDetails}
            caseStudyLabel={dict.works.viewFullProject}
          />
        ),
        inside: (
          <BodegaInsideDiagram
            onOpenCaseStudy={openDetails}
            caseStudyLabel={dict.works.viewFullProject}
          />
        ),
      };
    }

    if (project.slug === 'bonco') {
      return {
        outside: (
          <BoncoOutsideFace
            summary={project.summary[locale]}
            liveUrl={project.links?.live ?? 'https://bonco.com.co'}
            onOpenCaseStudy={openDetails}
            caseStudyLabel={dict.works.viewFullProject}
          />
        ),
        inside: (
          <BoncoInsideFlow
            onOpenCaseStudy={openDetails}
            caseStudyLabel={dict.works.viewFullProject}
          />
        ),
      };
    }

    const modules = project.architecture?.modules ?? [];
    return {
      outside: (
        <CampusWorkbench
          modules={modules}
          forcedMode="practice"
          onOpenCaseStudy={openDetails}
          caseStudyLabel={dict.works.viewFullProject}
        />
      ),
      inside: (
        <CampusWorkbench
          modules={modules}
          forcedMode="structure"
          onOpenCaseStudy={openDetails}
          caseStudyLabel={dict.works.viewFullProject}
        />
      ),
    };
  };

  return (
    <section
      ref={rootRef}
      id={sectionId}
      aria-labelledby="works-heading"
      className={styles.works}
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

          <p className={styles.indexHint}>{dict.works.indexHint}</p>
        </div>

        <div className={styles.piecesStack}>
          {PROJECTS.map((project, idx) => {
            const faces = renderProjectFaces(project);
            return (
              <TwoSidedPiece
                key={project.slug}
                id={project.slug}
                indexLabel={String(idx + 1).padStart(2, '0')}
                title={project.title}
                category={project.category[locale]}
                statusTag={project.statusTag?.[locale]}
                legend={`${dict.works.viewOfPrefix} ${project.title}`}
                outsideLabel={dict.works.outsideLabel}
                insideLabel={dict.works.insideLabel}
                initialFace={urlInitialFace}
                reducedMotion={reducedMotion}
                enableInitialHint={idx === 0}
                outside={faces.outside}
                inside={faces.inside}
                onFocusOrHover={() => {
                  setHoverMoodOverride(project.opticalMood);
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
