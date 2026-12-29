import { useSyncExternalStore } from 'react';
import {
  getServerTelemetrySnapshot,
  getTelemetrySnapshot,
  subscribeTelemetry,
  type QualitySnapshot,
} from '../../config/quality.config.ts';
import { useAtmosphere } from '../../motion/atmosphereStore.ts';
import styles from './DebugHud.module.css';

interface DebugHudProps {
  readonly quality: QualitySnapshot;
}

export function DebugHud({ quality }: DebugHudProps) {
  const telemetry = useSyncExternalStore(
    subscribeTelemetry,
    getTelemetrySnapshot,
    getServerTelemetrySnapshot,
  );
  const atmosphere = useAtmosphere();

  if (!quality.debugEnabled) return null;

  return (
    <aside aria-label="Debug telemetry" className={styles.hud}>
      <div className={styles.row}>
        <span className={styles.key}>FPS / ms</span>
        <span>
          {telemetry.fps} / {telemetry.frameTimeMs}
        </span>
      </div>
      <div className={styles.row}>
        <span className={styles.key}>Tier / DPR</span>
        <span>
          {quality.tier} / {telemetry.dpr}
        </span>
      </div>
      <div className={styles.row}>
        <span className={styles.key}>WebGL2 3D</span>
        <span>{telemetry.fboFormat}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.key}>Polarity</span>
        <span>{atmosphere.polarity}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.key}>Mood</span>
        <span>{atmosphere.hoverMoodOverride ?? atmosphere.baseMood}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.key}>Chapter</span>
        <span>{atmosphere.activeSectionId}</span>
      </div>
      <div className={styles.row}>
        <span className={styles.key}>Reduced</span>
        <span>{quality.reducedMotion ? 'true' : 'false'}</span>
      </div>
    </aside>
  );
}
