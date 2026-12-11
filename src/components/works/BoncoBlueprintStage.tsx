import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './BoncoBlueprintStage.module.css';

interface BoncoBlueprintStageProps {
  readonly openLabel: string;
  readonly onOpenDetails: () => void;
}

const LAYER_POSITIONS: ReadonlyArray<{ readonly x: number; readonly y: number }> = [
  { x: 74, y: 74 },
  { x: 210, y: 74 },
  { x: 346, y: 74 },
];

/**
 * Representación arquitectónica sin capturas de Bonco S.A.S para la vista principal:
 * diagrama interactivo del flujo TailwindCSS -> PHP -> MySQL sobre cristal oscuro,
 * reservando la captura real del sitio únicamente para el modal de detalles.
 */
export function BoncoBlueprintStage({ openLabel, onOpenDetails }: BoncoBlueprintStageProps) {
  const { dict } = useI18n();
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const bp = dict.works.boncoBlueprint;
  const activeLayer = bp.layers[selectedIdx] ?? bp.layers[0];
  if (activeLayer === undefined) return null;

  const firstNode = LAYER_POSITIONS[0] ?? { x: 74, y: 74 };
  const middleNode = LAYER_POSITIONS[1] ?? { x: 210, y: 74 };
  const lastNode = LAYER_POSITIONS[2] ?? { x: 346, y: 74 };

  return (
    <div className={styles.stage}>
      <div className={styles.chromeBar}>
        <span className={styles.statusCluster}>
          <span aria-hidden="true" className={styles.bronzeDot} />
          <span>{bp.statusLabel}</span>
        </span>
        <span className={styles.chromeTag}>{bp.layersHeading}</span>
      </div>

      <div className={styles.body}>
        <div className={styles.pipelineGrid}>
          <div className={styles.graphCard}>
            <div className={styles.graphMeta}>
              <span>TailwindCSS → PHP → MySQL</span>
              <span>3 capas</span>
            </div>

            <svg
              viewBox="0 0 420 148"
              role="img"
              aria-label={bp.layersHeading}
              className={styles.svgGraph}
            >
              <line
                x1={firstNode.x}
                y1={firstNode.y}
                x2={middleNode.x}
                y2={middleNode.y}
                className={styles.edgeBase}
              />
              <line
                x1={middleNode.x}
                y1={middleNode.y}
                x2={lastNode.x}
                y2={lastNode.y}
                className={styles.edgeBase}
              />

              <line
                x1={firstNode.x}
                y1={firstNode.y}
                x2={middleNode.x}
                y2={middleNode.y}
                className={styles.edgeSignal}
              />
              <line
                x1={middleNode.x}
                y1={middleNode.y}
                x2={lastNode.x}
                y2={lastNode.y}
                className={styles.edgeSignal}
              />

              {bp.layers.map((layer, idx) => {
                const pos = LAYER_POSITIONS[idx] ?? firstNode;
                const isSelected = idx === selectedIdx;
                return (
                  <g key={layer.id}>
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? 15 : 10}
                      fill={isSelected ? 'var(--bc-accent)' : 'var(--bc-panel)'}
                      stroke={isSelected ? 'var(--bc-accent)' : 'var(--bc-border)'}
                      strokeWidth="1.5"
                    />
                    <text
                      x={pos.x}
                      y={pos.y + 34}
                      textAnchor="middle"
                      fill={isSelected ? 'var(--bc-ink)' : 'var(--bc-muted)'}
                      fontSize="11"
                      fontFamily="var(--font-mono)"
                    >
                      {layer.tech}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div role="tablist" aria-label={bp.layersHeading} className={styles.layerTabs}>
              {bp.layers.map((layer, idx) => {
                const isSelected = idx === selectedIdx;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={styles.layerBtn}
                    data-active={isSelected ? 'true' : 'false'}
                    onClick={() => {
                      setSelectedIdx(idx);
                    }}
                  >
                    <span>{layer.label}</span>
                    <span className={styles.layerTech}>{layer.tech}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeLayer.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
              className={styles.detailCard}
            >
              <div className={styles.detailHead}>
                <code className={styles.detailTitle}>{activeLayer.tech}</code>
                <span className={styles.detailIdx}>{activeLayer.label}</span>
              </div>
              <p className={styles.detailDesc}>{activeLayer.description}</p>
              <pre className={styles.codeBlock}>
                <code>{activeLayer.snippet}</code>
              </pre>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className={styles.bottomBar}>
        <span className={styles.hint}>{bp.detailsHint}</span>
        <button
          type="button"
          className={styles.previewTrigger}
          data-cursor="open"
          onClick={onOpenDetails}
        >
          <span>{openLabel}</span>
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </div>
  );
}
