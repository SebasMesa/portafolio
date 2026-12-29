import { useState } from 'react';
import type { ProjectArchitectureModule } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './CampusWorkbench.module.css';

export type WorkbenchMode = 'practice' | 'structure';
type PreviewLayoutMode = 'grid' | 'stack';

interface CampusWorkbenchProps {
  readonly modules: readonly ProjectArchitectureModule[];
  /**
   * Cuando está dentro de `TwoSidedPiece`, `forcedMode` bloquea el modo (fuera = practice, dentro = structure)
   * y elimina el selector interno porque el control "Por fuera | Por dentro" de la pieza lo reemplaza.
   */
  readonly forcedMode?: WorkbenchMode | undefined;
  readonly onOpenCaseStudy?: (() => void) | undefined;
  readonly caseStudyLabel?: string | undefined;
}

/**
 * Escenario interactivo de Campus:
 * - Cara exterior (`practice`): "Cómo funciona" paso a paso en navegador.
 * - Cara interior (`structure`): "Cómo está hecho" con los 5 módulos reales del monorepo.
 */
export function CampusWorkbench({
  modules,
  forcedMode,
  onOpenCaseStudy,
  caseStudyLabel,
}: CampusWorkbenchProps) {
  const { locale, dict } = useI18n();
  const [internalMode, setInternalMode] = useState<WorkbenchMode>('practice');
  const [lessonIdx, setLessonIdx] = useState<number>(0);
  const [selectedModIdx, setSelectedModIdx] = useState<number>(0);
  const [previewLayout, setPreviewLayout] = useState<PreviewLayoutMode>('grid');

  const mode = forcedMode ?? internalMode;
  const wb = dict.works.campusWorkbench;
  const activeLesson = wb.lessons[lessonIdx] ?? wb.lessons[0];
  const activeMod = modules[selectedModIdx] ?? modules[0];

  if (activeLesson === undefined || activeMod === undefined) return null;

  return (
    <div className={styles.workbench} data-embedded={forcedMode !== undefined ? 'true' : 'false'}>
      <div className={styles.chromeBar}>
        <span className={styles.leftChrome}>
          <span aria-hidden="true" className={styles.liveDot} />
          <span>
            {wb.statusLabel} · {mode === 'practice' ? wb.modePractice : wb.modeStructure}
          </span>
        </span>

        {forcedMode === undefined ? (
          <div role="tablist" aria-label={wb.statusLabel} className={styles.segmented}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'practice'}
              className={styles.segBtn}
              data-active={mode === 'practice' ? 'true' : 'false'}
              onClick={() => {
                setInternalMode('practice');
              }}
            >
              {wb.modePractice}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'structure'}
              className={styles.segBtn}
              data-active={mode === 'structure' ? 'true' : 'false'}
              onClick={() => {
                setInternalMode('structure');
              }}
            >
              {wb.modeStructure}
            </button>
          </div>
        ) : onOpenCaseStudy !== undefined && caseStudyLabel !== undefined ? (
          <button
            type="button"
            className={styles.caseLinkBtn}
            data-cursor="open"
            onClick={onOpenCaseStudy}
          >
            <span>{caseStudyLabel}</span>
            <span aria-hidden="true">↗</span>
          </button>
        ) : null}
      </div>

      <div className={styles.stageBody}>
        {mode === 'practice' ? (
          <div className={styles.practiceLayout}>
            <div className={styles.stepsCol}>
              <p className={styles.hintText}>{wb.stepsHint}</p>

              <ol className={styles.ledgerList} role="tablist" aria-label={wb.stepsHint}>
                {wb.lessons.map((lesson, idx) => {
                  const isSelected = idx === lessonIdx;
                  return (
                    <li key={lesson.id} className={styles.ledgerItem}>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        className={styles.ledgerBtn}
                        data-active={isSelected ? 'true' : 'false'}
                        onClick={() => {
                          setLessonIdx(idx);
                        }}
                      >
                        <span className={styles.ledgerIndex}>{lesson.index}</span>
                        <span className={styles.ledgerTitle}>{lesson.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className={styles.stepExplain} role="tabpanel">
                <h4 className={styles.explainTitle}>{activeLesson.title}</h4>
                <p className={styles.explainBody}>{activeLesson.prompt}</p>
              </div>
            </div>

            <div className={styles.previewCol}>
              <div className={styles.previewHeader}>
                <span className={styles.previewLabel}>{wb.livePreviewLabel}</span>
                <button
                  type="button"
                  className={styles.layoutToggle}
                  onClick={() => {
                    setPreviewLayout((prev) => (prev === 'grid' ? 'stack' : 'grid'));
                  }}
                >
                  {wb.toggleLayoutLabel}
                </button>
              </div>

              <div className={styles.browserMock}>
                <div className={styles.browserBar}>
                  <span className={styles.browserTitle}>{activeLesson.previewHeading}</span>
                  <span className={styles.layoutModeTag}>
                    {previewLayout === 'grid' ? wb.layoutColumnsLabel : wb.layoutStackLabel}
                  </span>
                </div>

                <p className={styles.browserSubtitle}>{activeLesson.previewSubtitle}</p>

                <div className={styles.blocksGrid} data-layout={previewLayout}>
                  <div className={styles.blockTile}>HTML · {wb.lessons[0]?.label}</div>
                  <div className={styles.blockTile}>CSS · {wb.lessons[1]?.label}</div>
                  <div className={styles.blockTile}>JS · {wb.lessons[2]?.label}</div>
                  <div className={styles.blockTile}>{wb.livePassBadge}</div>
                </div>
              </div>

              <div className={styles.checkRow}>
                <span>{activeLesson.checkLabel}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className={styles.structureLayout}>
            <p className={styles.hintText}>{wb.architectureIntro}</p>

            <ol className={styles.modulesLedger}>
              {modules.map((mod, idx) => {
                const isOpen = idx === selectedModIdx;
                const humanTitle = wb.moduleTitles[mod.path] ?? mod.path;
                return (
                  <li key={mod.path} className={styles.moduleItem}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      className={styles.moduleTrigger}
                      data-active={isOpen ? 'true' : 'false'}
                      onClick={() => {
                        setSelectedModIdx(idx);
                      }}
                    >
                      <span className={styles.ledgerIndex}>
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className={styles.moduleTextGroup}>
                        <span className={styles.moduleHuman}>{humanTitle}</span>
                        <code className={styles.modulePath}>{mod.path}</code>
                      </span>
                      <span className={styles.moduleSign}>{isOpen ? '−' : '+'}</span>
                    </button>

                    {isOpen ? (
                      <p className={styles.moduleDesc}>{mod.responsibility[locale]}</p>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
