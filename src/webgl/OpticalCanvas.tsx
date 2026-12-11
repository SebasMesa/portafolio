import { useEffect, useRef, useState } from 'react';
import {
  inspectWebGLRenderer,
  recordRenderStats,
  setFallbackTelemetry,
  type QualitySnapshot,
} from '../config/quality.config.ts';
import {
  FRAME_INPUT,
  getEffectiveOpticalMood,
  useAtmosphere,
} from '../motion/atmosphereStore.ts';
import { registerWebGLRenderCallback } from '../motion/scrollRuntime.ts';
import { OpticalFieldEngine } from './OpticalFieldEngine.ts';
import styles from './OpticalCanvas.module.css';

interface OpticalCanvasProps {
  readonly quality: QualitySnapshot;
}

/**
 * Lienzo WebGL2 fijo de fondo sincronizado con el ticker único.
 * Degrada automáticamente a respaldo CSS OKLCH en tier 'low', reduced-motion o si falta WebGL2.
 */
export function OpticalCanvas({ quality }: OpticalCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<OpticalFieldEngine | null>(null);
  const specRef = useRef(quality.spec);
  const [glFailed, setGlFailed] = useState<boolean>(false);
  const atmosphere = useAtmosphere();

  const effectiveMood = atmosphere.hoverMoodOverride ?? atmosphere.baseMood;
  const shouldUseWebGL = quality.spec.enableWebGL && !quality.reducedMotion && !glFailed;

  useEffect(() => {
    if (!shouldUseWebGL) {
      setFallbackTelemetry();
      registerWebGLRenderCallback(null);
      return;
    }

    const canvas = canvasRef.current;
    if (canvas === null) return;

    const engine = new OpticalFieldEngine(canvas, specRef.current);
    const result = engine.init();

    if (!result.ok || result.gl === null) {
      engine.dispose();
      setFallbackTelemetry();
      registerWebGLRenderCallback(null);
      queueMicrotask(() => {
        setGlFailed(true);
      });
      return;
    }

    engineRef.current = engine;
    inspectWebGLRenderer(result.gl, result.fboFormat);
    engine.setTargetMood(getEffectiveOpticalMood());

    const syncSize = () => {
      engine.resize(window.innerWidth, window.innerHeight, window.devicePixelRatio);
    };
    syncSize();

    const observer = new ResizeObserver(syncSize);
    observer.observe(document.documentElement);

    registerWebGLRenderCallback((elapsedSec, dtSec) => {
      engine.render(elapsedSec, dtSec, FRAME_INPUT);
      recordRenderStats(dtSec, engine.getDpr(), engine.getFboFormat(), true);
    });

    return () => {
      registerWebGLRenderCallback(null);
      observer.disconnect();
      engine.dispose();
      engineRef.current = null;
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

  if (!shouldUseWebGL) {
    return (
      <div
        aria-hidden="true"
        className={styles.cssFallback}
        data-polarity={atmosphere.polarity}
      />
    );
  }

  return <canvas ref={canvasRef} aria-hidden="true" className={styles.backdropCanvas} />;
}
