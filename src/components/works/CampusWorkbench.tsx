import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { ProjectArchitectureModule } from '../../content/projects.schema.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './CampusWorkbench.module.css';

interface CampusWorkbenchProps {
  readonly modules: readonly ProjectArchitectureModule[];
}

type CampusThemeMode = 'dark' | 'light';
type WorkbenchMode = 'topology' | 'editor';
type PreviewLayoutMode = 'grid' | 'stack';

const MODULE_SNIPPETS: Readonly<Record<string, string>> = {
  'apps/web': `<main>\n  <h1>Campus · 10° & 11°</h1>\n</main>\n// Next.js 16 + CSP Nonce`,
  'packages/ui': `--camara-clara: #F6F7F4;\n--tinta-fria: #090B0F;\n// 15 componentes @base-ui/react`,
  'packages/config': `export const i18n = { defaultLocale: 'es' };\n// Configuración agnóstica compartida`,
  'packages/db': `create policy "own_progress"\n  on lessons for select\n  using (auth.uid() = user_id);`,
  'packages/content': `assertHtmlContains('<main>', code);\nassertCssRule('display', 'grid');`,
};

const LIVE_LESSON_CODE: Readonly<Record<string, string>> = {
  semantic: `<main class="aula">\n  <h1>Mi primera práctica</h1>\n  <section>HTML real en vivo</section>\n</main>`,
  grid: `.aula {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 0.75rem;\n}`,
  oklch: `:root {\n  --surface: oklch(0.97 0.004 110);\n  --ink: oklch(0.14 0.008 260);\n}`,
};

const NODE_POSITIONS: ReadonlyArray<{ readonly x: number; readonly y: number }> = [
  { x: 210, y: 34 },
  { x: 64, y: 152 },
  { x: 162, y: 152 },
  { x: 260, y: 152 },
  { x: 356, y: 152 },
];

/**
 * Estudio interactivo de Campus:
 * 1) Conmuta en vivo sus temas OKLCH reales (#F6F7F4 Cámara clara <-> #090B0F Tinta fría)
 * 2) Modo Topología: grafo SVG animado del monorepo pnpm de 5 paquetes
 * 3) Modo Editor vivo: verificador interactivo de prácticas HTML/CSS para grados 10° y 11°
 */
export function CampusWorkbench({ modules }: CampusWorkbenchProps) {
  const { locale, dict } = useI18n();
  const [themeMode, setThemeMode] = useState<CampusThemeMode>('dark');
  const [mode, setMode] = useState<WorkbenchMode>('topology');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [lessonIdx, setLessonIdx] = useState<number>(0);
  const [previewLayout, setPreviewLayout] = useState<PreviewLayoutMode>('grid');

  const wb = dict.works.campusWorkbench;
  const activeMod = modules[selectedIdx] ?? modules[0];
  const activeLesson = wb.lessons[lessonIdx] ?? wb.lessons[0];

  if (activeMod === undefined || activeLesson === undefined) return null;

  const activeSnippet = MODULE_SNIPPETS[activeMod.path] ?? `// ${activeMod.path}`;
  const activeLessonCode = LIVE_LESSON_CODE[activeLesson.id] ?? '';
  const rootPos = NODE_POSITIONS[0] ?? { x: 210, y: 34 };

  return (
    <div className={styles.workbench} data-campus-theme={themeMode}>
      <div className={styles.chromeBar}>
        <span className={styles.leftChrome}>
          <span aria-hidden="true" className={styles.liveDot} />
          <span>
            {wb.statusLabel} · {themeMode === 'light' ? '#F6F7F4' : '#090B0F'}
          </span>
        </span>

        <div className={styles.controlsCluster}>
          <div role="tablist" aria-label={wb.packagesHeading} className={styles.segmented}>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'topology'}
              className={styles.segBtn}
              data-active={mode === 'topology' ? 'true' : 'false'}
              onClick={() => {
                setMode('topology');
              }}
            >
              {wb.modeTopology}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'editor'}
              className={styles.segBtn}
              data-active={mode === 'editor' ? 'true' : 'false'}
              onClick={() => {
                setMode('editor');
              }}
            >
              {wb.modeLiveEditor}
            </button>
          </div>

          <div role="group" aria-label={wb.statusLabel} className={styles.segmented}>
            <button
              type="button"
              className={styles.segBtn}
              data-active={themeMode === 'light' ? 'true' : 'false'}
              aria-pressed={themeMode === 'light'}
              onClick={() => {
                setThemeMode('light');
              }}
            >
              {wb.themeLight}
            </button>
            <button
              type="button"
              className={styles.segBtn}
              data-active={themeMode === 'dark' ? 'true' : 'false'}
              aria-pressed={themeMode === 'dark'}
              onClick={() => {
                setThemeMode('dark');
              }}
            >
              {wb.themeDark}
            </button>
          </div>
        </div>
      </div>

      <div className={styles.stageBody}>
        <AnimatePresence mode="wait" initial={false}>
          {mode === 'topology' ? (
            <motion.div
              key="mode-topology"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className={styles.topologyLayout}
            >
              <div className={styles.graphCard}>
                <div className={styles.graphCaption}>
                  <span>{wb.packagesHeading}</span>
                  <span>{modules.length} workspaces</span>
                </div>

                <svg viewBox="0 0 420 190" className={styles.svgGraph} aria-hidden="true">
                  {modules.slice(1).map((mod, offset) => {
                    const idx = offset + 1;
                    const targetPos = NODE_POSITIONS[idx] ?? { x: 210, y: 152 };
                    const midY = (rootPos.y + targetPos.y) * 0.5;
                    const pathD = `M ${String(rootPos.x)} ${String(rootPos.y + 12)} C ${String(rootPos.x)} ${String(midY)}, ${String(targetPos.x)} ${String(midY)}, ${String(targetPos.x)} ${String(targetPos.y - 12)}`;
                    const isHighlighted = selectedIdx === 0 || selectedIdx === idx;
                    return (
                      <g key={mod.path}>
                        <path d={pathD} className={styles.edgeBase} />
                        {isHighlighted ? <path d={pathD} className={styles.edgeSignal} /> : null}
                      </g>
                    );
                  })}

                  {modules.map((mod, idx) => {
                    const pos = NODE_POSITIONS[idx] ?? { x: 210, y: 95 };
                    const isSelected = idx === selectedIdx;
                    return (
                      <g key={mod.path}>
                        <circle
                          cx={pos.x}
                          cy={pos.y}
                          r={isSelected ? 13 : 9}
                          fill={isSelected ? 'var(--wb-accent)' : 'var(--wb-panel)'}
                          stroke={isSelected ? 'var(--wb-accent)' : 'var(--wb-border)'}
                          strokeWidth="2"
                        />
                        <text
                          x={pos.x}
                          y={pos.y + (idx === 0 ? -18 : 26)}
                          textAnchor="middle"
                          fill="var(--wb-muted)"
                          fontSize="10"
                          fontFamily="JetBrains Mono, monospace"
                        >
                          {mod.path.replace('packages/', '')}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className={styles.nodeGrid} role="tablist" aria-label={wb.topologyHint}>
                  {modules.map((mod, idx) => {
                    const isSelected = idx === selectedIdx;
                    return (
                      <button
                        key={mod.path}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        className={styles.nodeBtn}
                        data-active={isSelected ? 'true' : 'false'}
                        onClick={() => {
                          setSelectedIdx(idx);
                        }}
                      >
                        <span>{mod.path}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={styles.detailCard} role="tabpanel">
                <div>
                  <code className={styles.detailPath}>{activeMod.path}</code>
                  <p className={styles.detailCopy}>{activeMod.responsibility[locale]}</p>
                </div>

                <pre className={styles.codeBox}>
                  <code>{activeSnippet}</code>
                </pre>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="mode-editor"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              className={styles.liveEditorLayout}
            >
              <div className={styles.lessonColumn}>
                <div className={styles.lessonTabs} role="tablist" aria-label={wb.livePreviewLabel}>
                  {wb.lessons.map((lesson, idx) => (
                    <button
                      key={lesson.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === lessonIdx}
                      className={styles.segBtn}
                      data-active={idx === lessonIdx ? 'true' : 'false'}
                      onClick={() => {
                        setLessonIdx(idx);
                      }}
                    >
                      {lesson.label}
                    </button>
                  ))}
                </div>

                <p className={styles.lessonPrompt}>{activeLesson.prompt}</p>

                <pre className={styles.codeBox}>
                  <code>{activeLessonCode}</code>
                </pre>
              </div>

              <div className={styles.previewColumn}>
                <div className={styles.graphCaption}>
                  <span>{wb.livePreviewLabel}</span>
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

                <div className={styles.previewCanvas} data-layout={previewLayout}>
                  <div className={styles.previewTile}>
                    &lt;main&gt; · {previewLayout === 'grid' ? 'grid (2 cols)' : '1 col'}
                  </div>
                  <div className={styles.previewTile}>
                    OKLCH · {themeMode === 'light' ? '#F6F7F4' : '#090B0F'}
                  </div>
                  <div className={styles.previewTile}>@base-ui/react · WCAG AA</div>
                  <div className={styles.previewTile}>Supabase RLS · CSP Nonce</div>
                </div>

                <div className={styles.assertionRow}>
                  <span>✓ {activeLesson.assertion}</span>
                  <span>{wb.livePassBadge}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
