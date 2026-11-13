import { useSyncExternalStore } from 'react';
import { ACTIVE_PALETTE } from '../config/theme.config.ts';
import {
  getQualitySnapshot,
  getTelemetrySnapshot,
  subscribeQuality,
  subscribeTelemetry,
} from '../config/quality.config.ts';
import styles from './DebugHud.module.css';

/**
 * Panel diagnostico montado exclusivamente cuando ?debug=1 esta presente en la URL.
 */
export function DebugHud() {
  const quality = useSyncExternalStore(subscribeQuality, getQualitySnapshot);
  const telemetry = useSyncExternalStore(subscribeTelemetry, getTelemetrySnapshot);

  return (
    <aside aria-label="Telemetria WebGL2" className={styles['hud']} data-testid="debug-hud">
      <div className={styles['title']}>WebGL2 Telemetry</div>
      <div className={styles['row']}>
        <span className={styles['label']}>PALETTE</span>
        <span data-testid="hud-palette">{ACTIVE_PALETTE}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>TIER</span>
        <span data-testid="hud-tier">
          {quality.tier}
          {quality.forcedByQuery ? ' (url)' : ''}
        </span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>FPS</span>
        <span data-testid="hud-fps">{telemetry.fps}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>FRAME MS</span>
        <span data-testid="hud-frametime">{telemetry.frameTimeMs}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>DRAW CALLS</span>
        <span data-testid="hud-drawcalls">{telemetry.drawCalls}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>TRIANGLES</span>
        <span data-testid="hud-triangles">{telemetry.triangles}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>DPR</span>
        <span data-testid="hud-dpr">{telemetry.dpr}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>GEOMETRIES</span>
        <span data-testid="hud-geometries">{telemetry.geometries}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>TEXTURES</span>
        <span data-testid="hud-textures">{telemetry.textures}</span>
      </div>
      <div className={styles['row']}>
        <span className={styles['label']}>REDUCED</span>
        <span data-testid="hud-reduced">{quality.reducedMotion ? 'yes' : 'no'}</span>
      </div>
    </aside>
  );
}
