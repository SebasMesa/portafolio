import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  getServerTelemetrySnapshot,
  getTelemetrySnapshot,
  subscribeTelemetry,
} from '../../config/quality.config.ts';
import { AUTHOR_PROFILE } from '../../content/about.ts';
import { useI18n } from '../../i18n/useI18n.ts';
import { TwoSidedPiece } from './TwoSidedPiece.tsx';
import styles from './SiteXrayPiece.module.css';

interface LiveDeviceMetrics {
  readonly lcpMs: number | null;
  readonly transferBytes: number | null;
  readonly fromCache: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${String(bytes)} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface SiteXrayPieceProps {
  readonly reducedMotion: boolean;
}

/**
 * Sección 4.8 · El cierre: voltear la página.
 * Mismo control "Por fuera | Por dentro".
 * Al voltear, muestra solo datos reales medidos en el dispositivo del visitante en ese momento
 * (LCP por PerformanceObserver, transferSize o caché, FPS reales de la escultura y enlace al código).
 * Nunca inventa ni muestra un número fijo.
 */
export function SiteXrayPiece({ reducedMotion }: SiteXrayPieceProps) {
  const { locale, dict } = useI18n();
  const telemetry = useSyncExternalStore(
    subscribeTelemetry,
    getTelemetrySnapshot,
    getServerTelemetrySnapshot,
  );
  const [metrics, setMetrics] = useState<LiveDeviceMetrics>({
    lcpMs: null,
    transferBytes: null,
    fromCache: false,
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof performance === 'undefined') return;

    const computeTransfer = (): { bytes: number | null; fromCache: boolean } => {
      try {
        const navEntries = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
        const resEntries = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
        let sawTransferProperty = false;
        let sum = 0;

        for (const entry of [...navEntries, ...resEntries]) {
          if (typeof entry.transferSize === 'number') {
            sawTransferProperty = true;
            sum += entry.transferSize;
          }
        }
        if (!sawTransferProperty) return { bytes: null, fromCache: false };
        return { bytes: sum, fromCache: sum === 0 };
      } catch {
        return { bytes: null, fromCache: false };
      }
    };

    const initialTransfer = computeTransfer();
    const rafId = window.requestAnimationFrame(() => {
      setMetrics((prev) => ({
        ...prev,
        transferBytes: initialTransfer.bytes,
        fromCache: initialTransfer.fromCache,
      }));
    });

    let lcpObserver: PerformanceObserver | null = null;
    if (typeof PerformanceObserver !== 'undefined') {
      try {
        lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const last = entries[entries.length - 1];
          if (last !== undefined && Number.isFinite(last.startTime) && last.startTime > 0) {
            const nextTransfer = computeTransfer();
            setMetrics({
              lcpMs: Math.round(last.startTime),
              transferBytes: nextTransfer.bytes,
              fromCache: nextTransfer.fromCache,
            });
          }
        });
        lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
      } catch {
        // LCP PerformanceObserver no soportado en este navegador -> se omite honestamente
      }
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      lcpObserver?.disconnect();
    };
  }, []);

  const hasLcp = metrics.lcpMs !== null;
  const hasTransfer = metrics.transferBytes !== null;
  const hasFps = telemetry.webglActive && telemetry.fps > 0;

  return (
    <TwoSidedPiece
      id="this-page"
      title={dict.xray.title}
      category={dict.xray.subtitle}
      legend={dict.xray.switchLegend}
      outsideLabel={dict.works.outsideLabel}
      insideLabel={dict.works.insideLabel}
      reducedMotion={reducedMotion}
      className={styles.pieceOverride}
      outside={
        <div className={styles.outsideFace}>
          <p className={styles.outsideLead}>{dict.xray.outsideLine}</p>
          <p className={styles.outsideHint}>{dict.xray.outsideHint}</p>
        </div>
      }
      inside={
        <div className={styles.insideFace}>
          <div className={styles.insideHeader}>
            <h4 className={styles.insideTitle}>{dict.xray.insideHeading}</h4>
            <a
              href={AUTHOR_PROFILE.portfolioRepoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.repoLink}
              data-cursor="visit"
            >
              <span>{dict.xray.sourceCodeCta}</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <dl className={styles.metricsGrid}>
            {metrics.lcpMs !== null ? (
              <div className={styles.metricItem}>
                <dt className={styles.metricLabel}>{dict.xray.lcpLabel}</dt>
                <dd className={styles.metricValue}>
                  {(metrics.lcpMs / 1000).toFixed(2)} s
                </dd>
              </div>
            ) : null}

            {metrics.transferBytes !== null ? (
              <div className={styles.metricItem}>
                <dt className={styles.metricLabel}>{dict.xray.transferLabel}</dt>
                <dd className={styles.metricValue}>
                  {metrics.fromCache
                    ? dict.xray.cachedLabel
                    : formatBytes(metrics.transferBytes)}
                </dd>
              </div>
            ) : null}

            {hasFps ? (
              <div className={styles.metricItem}>
                <dt className={styles.metricLabel}>{dict.xray.fpsLabel}</dt>
                <dd className={styles.metricValue}>{telemetry.fps} FPS</dd>
              </div>
            ) : null}
          </dl>

          {!hasLcp && !hasTransfer && !hasFps ? (
            <p className={styles.fallbackNote}>
              {locale === 'es'
                ? 'Este navegador no expone telemetría de rendimiento en este momento.'
                : 'This browser does not expose performance telemetry right now.'}
            </p>
          ) : null}
        </div>
      }
    />
  );
}
