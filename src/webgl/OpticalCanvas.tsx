import { useEffect, useRef, useState } from 'react';
import {
  inspectWebGLRenderer,
  recordRenderStats,
  setFallbackTelemetry,
  type QualitySnapshot,
} from '../config/quality.config.ts';
import type { Polarity } from '../config/theme.config.ts';
import {
  FRAME_INPUT,
  getEffectiveOpticalMood,
  useAtmosphere,
} from '../motion/atmosphereStore.ts';
import { registerWebGLRenderCallback } from '../motion/scrollRuntime.ts';
import type { OpticalFieldEngine } from './OpticalFieldEngine.ts';
import styles from './OpticalCanvas.module.css';

interface OpticalCanvasProps {
  readonly quality: QualitySnapshot;
}

function getBackupSrc(polarity: Polarity, inside: boolean): string {
  const base = import.meta.env.BASE_URL;
  return `${base}media/sculpture/${polarity}-${inside ? 'inside' : 'outside'}.webp`;
}

function scheduleAfterLoadIdle(task: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  let idleId = 0;
  let timeoutId = 0;
  let cancelled = false;

  const queueIdle = () => {
    if (cancelled) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      idleId = win.requestIdleCallback(
        () => {
          if (!cancelled) task();
        },
        { timeout: 1400 },
      );
    } else {
      timeoutId = window.setTimeout(() => {
        if (!cancelled) task();
      }, 260);
    }
  };

  if (document.readyState === 'complete') {
    queueIdle();
  } else {
    window.addEventListener('load', queueIdle, { once: true });
  }

  return () => {
    cancelled = true;
    window.removeEventListener('load', queueIdle);
    const win = window as Window & { cancelIdleCallback?: (id: number) => void };
    if (idleId !== 0 && typeof win.cancelIdleCallback === 'function') {
      win.cancelIdleCallback(idleId);
    }
    if (timeoutId !== 0) {
      window.clearTimeout(timeoutId);
    }
  };
}

/**
 * Escultura 3D adaptable con respaldo WebP transparente siempre listo:
 * - Mientras arranca el motor (y siempre en tier 'low' o reducedMotion), muestra los WebP
 *   pre-renderizados desde el mismo shader (fuera y dentro) para cero pantallas vacías.
 * - El motor WebGL2 se carga de forma diferida tras `load` y en tiempo libre.
 * - Se detiene automáticamente con pestaña oculta, ficha abierta, Índice abierto o canvas no visible.
 * - Limita el ritmo a 30 FPS en celular (`medium`) y 60 FPS en escritorio.
 */
export function OpticalCanvas({ quality }: OpticalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<OpticalFieldEngine | null>(null);
  const specRef = useRef(quality.spec);
  const pausedRef = useRef<boolean>(false);
  const canvasVisibleRef = useRef<boolean>(true);

  const [glFailed, setGlFailed] = useState<boolean>(false);
  const [webglReady, setWebglReady] = useState<boolean>(false);

  const atmosphere = useAtmosphere();
  const effectiveMood = atmosphere.hoverMoodOverride ?? atmosphere.baseMood;
  const shouldUseWebGL = quality.spec.enableWebGL && !quality.reducedMotion && !glFailed;
  const isOverlayCovering =
    atmosphere.activeWorkSlug !== null ||
    (atmosphere.indexOpen && quality.isMobileViewport);

  useEffect(() => {
    pausedRef.current = isOverlayCovering;
  }, [isOverlayCovering]);

  useEffect(() => {
    if (!shouldUseWebGL) {
      setFallbackTelemetry();
      registerWebGLRenderCallback(null);
      return;
    }

    let disposed = false;
    let observer: ResizeObserver | null = null;
    let visObserver: IntersectionObserver | null = null;
    let engine: OpticalFieldEngine | null = null;

    const cancelSchedule = scheduleAfterLoadIdle(() => {
      if (disposed) return;

      void import('./OpticalFieldEngine.ts').then(({ OpticalFieldEngine: EngineCtor }) => {
        if (disposed) return;
        const canvas = canvasRef.current;
        if (canvas === null) return;

        const instance = new EngineCtor(canvas, specRef.current);
        const result = instance.init();

        if (!result.ok || result.gl === null) {
          instance.dispose();
          setFallbackTelemetry();
          registerWebGLRenderCallback(null);
          setGlFailed(true);
          return;
        }

        engine = instance;
        engineRef.current = instance;
        inspectWebGLRenderer(result.gl, result.fboFormat);
        instance.setTargetMood(getEffectiveOpticalMood());

        const syncSize = () => {
          instance.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
        };
        syncSize();

        observer = new ResizeObserver(syncSize);
        observer.observe(document.documentElement);

        if (typeof IntersectionObserver !== 'undefined') {
          visObserver = new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              if (entry !== undefined) {
                canvasVisibleRef.current = entry.isIntersecting;
              }
            },
            { threshold: 0 },
          );
          visObserver.observe(canvas);
        }

        let accumDt = 0;

        registerWebGLRenderCallback((elapsedSec, dtSec) => {
          if (document.hidden || pausedRef.current || !canvasVisibleRef.current) {
            return;
          }

          const targetFps = specRef.current.targetFps;
          if (targetFps > 0 && targetFps < 55) {
            accumDt += dtSec;
            const minInterval = 1 / targetFps;
            if (accumDt < minInterval) return;
            const stepDt = Math.min(accumDt, 0.1);
            accumDt = 0;
            instance.render(elapsedSec, stepDt, FRAME_INPUT);
            recordRenderStats(stepDt, instance.getDpr(), instance.getFboFormat(), true);
            return;
          }

          instance.render(elapsedSec, dtSec, FRAME_INPUT);
          recordRenderStats(dtSec, instance.getDpr(), instance.getFboFormat(), true);
        });

        setWebglReady(true);
      });
    });

    return () => {
      disposed = true;
      cancelSchedule();
      registerWebGLRenderCallback(null);
      observer?.disconnect();
      visObserver?.disconnect();
      engine?.dispose();
      engineRef.current = null;
      setWebglReady(false);
    };
  }, [shouldUseWebGL]);

  useEffect(() => {
    specRef.current = quality.spec;
    engineRef.current?.updateTier(quality.spec);
    if (engineRef.current !== null) {
      engineRef.current.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    }
  }, [quality.spec]);

  useEffect(() => {
    engineRef.current?.setTargetMood(effectiveMood);
  }, [effectiveMood]);

  const showStaticSculpture = !shouldUseWebGL || !webglReady;
  const polarity = atmosphere.polarity;
  const isInside = atmosphere.sculptureInside;

  return (
    <>
      <div
        aria-hidden="true"
        className={styles.fallbackStage}
        data-polarity={polarity}
        data-section={atmosphere.activeSectionId}
        data-visible={showStaticSculpture ? 'true' : 'false'}
      >
        <div className={styles.sculptureAnchor}>
          <img
            src={getBackupSrc(polarity, false)}
            alt=""
            width={900}
            height={900}
            decoding="async"
            fetchPriority={polarity === 'paper' ? 'high' : 'auto'}
            className={styles.backupImg}
            data-active={!isInside ? 'true' : 'false'}
          />
          <img
            src={getBackupSrc(polarity, true)}
            alt=""
            width={900}
            height={900}
            decoding="async"
            loading="lazy"
            className={styles.backupImg}
            data-active={isInside ? 'true' : 'false'}
          />
        </div>
      </div>

      {shouldUseWebGL ? (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className={styles.backdropCanvas}
          data-ready={webglReady ? 'true' : 'false'}
        />
      ) : null}
    </>
  );
}
