import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useI18n } from '../../i18n/useI18n.ts';
import styles from './BoncoBlueprintStage.module.css';

interface BoncoBlueprintStageProps {
  readonly openLabel?: string | undefined;
  readonly onOpenDetails?: (() => void) | undefined;
}

/**
 * Desglose interactivo de Bonco S.A.S alineado con la estética de "Stack técnico"
 * (filas numeradas con filetes finos y lenguaje directo para cualquier público).
 */
export function BoncoBlueprintStage({ openLabel, onOpenDetails }: BoncoBlueprintStageProps) {
  const { dict } = useI18n();
  const [selectedIdx, setSelectedIdx] = useState<number>(0);

  const bp = dict.works.boncoBlueprint;
  const activeLayer = bp.layers[selectedIdx] ?? bp.layers[0];
  if (activeLayer === undefined) return null;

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
        <p className={styles.flowHint}>{bp.flowHint}</p>

        <ol className={styles.ledger}>
          {bp.layers.map((layer, idx) => {
            const isOpen = idx === selectedIdx;
            return (
              <li key={layer.id} className={styles.layerItem}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  className={styles.layerTrigger}
                  data-active={isOpen ? 'true' : 'false'}
                  onClick={() => {
                    setSelectedIdx(idx);
                  }}
                >
                  <span className={styles.layerIndex}>{layer.index}</span>
                  <span className={styles.layerTitle}>{layer.label}</span>
                  <span className={styles.layerTechBadge}>{layer.tech}</span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen ? (
                    <motion.div
                      key={`${layer.id}-panel`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className={styles.layerPanel}
                    >
                      <p className={styles.layerDesc}>{layer.description}</p>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
      </div>

      {onOpenDetails !== undefined && openLabel !== undefined ? (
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
      ) : null}
    </div>
  );
}
