import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectArchitectureModule } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './CampusWorkbench.module.css';

interface CampusWorkbenchProps {
  readonly modules: readonly ProjectArchitectureModule[];
}

type WorkbenchMode = 'practice' | 'structure';
type PreviewLayoutMode = 'grid' | 'stack';

/**
 * Escenario interactivo de Campus pensado para cualquier visitante:
 * 1) "Cómo funciona": muestra paso a paso cómo un estudiante escribe y ve resultados en el navegador.
 * 2) "Cómo está hecho": explica las 5 partes técnicas en lenguaje claro, sin muros de código.
 */
export function CampusWorkbench({ modules }: CampusWorkbenchProps) {
  const { locale, dict } = useI18n();
  const [mode, setMode] = useState<WorkbenchMode>('practice');
  const [lessonIdx, setLessonIdx] = useState<number>(0);
  const [selectedModIdx, setSelectedModIdx] = useState<number>(0);
  const [previewLayout, setPreviewLayout] = useState<PreviewLayoutMode>('grid');

  const wb = dict.works.campusWorkbench;
  const activeLesson = wb.lessons[lessonIdx] ?? wb.lessons[0];
  const activeMod = modules[selectedModIdx] ?? modules[0];

  if (activeLesson === undefined || activeMod === undefined) return null;

  return (
    <div className={styles.workbench}>
      <div className={styles.chromeBar}>
        <span className={styles.leftChrome}>
          <span aria-hidden="true" className={styles.liveDot} />
          <span>{wb.statusLabel}</span>
        </span>

        <div role="tablist" aria-label={wb.statusLabel} className={styles.segmented}>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'practice'}
            className={styles.segBtn}
            data-active={mode === 'practice' ? 'true' : 'false'}
            onClick={() => {
              setMode('practice');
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
              setMode('structure');
            }}
          >
            {wb.modeStructure}
          </button>
        </div>
      </div>

      <div className={styles.stageBody}>
        <AnimatePresence mode="wait" initial={false}>
          {mode === 'practice' ? (
            <motion.div
              key="mode-practice"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className={styles.practiceLayout}
            >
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
            </motion.div>
          ) : (
            <motion.div
              key="mode-structure"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className={styles.structureLayout}
            >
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
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
