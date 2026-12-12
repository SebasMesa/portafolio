import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getQualitySnapshot, subscribeQuality } from '../../config/quality.config.ts';
import { registerHeroParticleCallback } from '../../motion/scrollRuntime.ts';
import { ParticleNameEngine } from '../../webgl/ParticleNameEngine.ts';
import styles from './ParticleNameCanvas.module.css';

interface ParticleNameCanvasProps {
  readonly firstName: string;
  readonly lastName: string;
  readonly reducedMotion: boolean;
  readonly revealReady: boolean;
}

/**
 * Tipografía óptica monumental en WebGL2 (Antonio Variable sobre portada clara):
 * Tinta carbón con reflejo especular direccional en reposo; al pasar el puntero
 * reacciona con refracción líquida, bordes prismáticos y una fina bruma de micro-destellos.
 */
export function ParticleNameCanvas({
  firstName,
  lastName,
  reducedMotion,
  revealReady,
}: ParticleNameCanvasProps) {
  const quality = useSyncExternalStore(
    subscribeQuality,
    getQualitySnapshot,
    getQualitySnapshot,
  );
  const hostRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<ParticleNameEngine | null>(null);
  const visibleRef = useRef<boolean>(true);
  const [glFailed, setGlFailed] = useState<boolean>(false);

  const shouldUseParticles = quality.spec.enableWebGL && !reducedMotion && !glFailed;
  const maxParticles = quality.tier === 'high' ? 14000 : 9000;
  const maxParticlesRef = useRef<number>(maxParticles);

  useEffect(() => {
    if (!shouldUseParticles) {
      registerHeroParticleCallback(null);
      return;
    }

    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (host === null || canvas === null) return;

    const engine = new ParticleNameEngine(canvas, maxParticlesRef.current);
    if (!engine.init()) {
      engine.dispose();
      registerHeroParticleCallback(null);
      queueMicrotask(() => {
        setGlFailed(true);
      });
      return;
    }
    engineRef.current = engine;

    let cancelled = false;
    let rebuiltOnce = false;

    const rebuild = () => {
      if (cancelled) return;
      const rect = host.getBoundingClientRect();
      if (rect.width < 12 || rect.height < 12) return;
      engine.resize(rect.width, rect.height, window.devicePixelRatio);
      engine.rebuildFromTypography(firstName, lastName);
      rebuiltOnce = true;
    };

    const startAfterFonts = async () => {
      try {
        await document.fonts.ready;
        await Promise.all([
          document.fonts.load("700 64px 'Antonio'"),
          document.fonts.load("400 64px 'Antonio'"),
        ]);
      } catch {
        // fonts API fallback
      }
      if (!cancelled) {
        rebuild();
      }
    };

    void startAfterFonts();

    const resizeObserver = new ResizeObserver(() => {
      if (rebuiltOnce) {
        rebuild();
      }
    });
    resizeObserver.observe(host);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry !== undefined) {
          visibleRef.current = entry.isIntersecting;
        }
      },
      { threshold: 0.01 },
    );
    io.observe(host);

    registerHeroParticleCallback((elapsedSec, dtSec) => {
      if (visibleRef.current) {
        engine.render(elapsedSec, dtSec);
      }
    });

    return () => {
      cancelled = true;
      registerHeroParticleCallback(null);
      io.disconnect();
      resizeObserver.disconnect();
      engine.dispose();
      engineRef.current = null;
    };
  }, [shouldUseParticles, firstName, lastName]);

  useEffect(() => {
    maxParticlesRef.current = maxParticles;
    engineRef.current?.setMaxParticles(maxParticles);
  }, [maxParticles]);

  const updatePointer = (clientX: number, clientY: number, active: boolean) => {
    const engine = engineRef.current;
    const canvas = canvasRef.current;
    if (engine === null || canvas === null) return;
    if (!active) {
      engine.setPointer(-9999, -9999, false);
      return;
    }
    const rect = canvas.getBoundingClientRect();
    engine.setPointer(clientX - rect.left, clientY - rect.top, true);
  };

  if (!shouldUseParticles) {
    return (
      <div className={styles.fallbackWrap} data-ready={revealReady ? 'true' : 'false'}>
        <h1 className={styles.fallbackFirst}>{firstName}</h1>
        <p className={styles.fallbackLast}>{lastName}</p>
      </div>
    );
  }

  return (
    <div
      ref={hostRef}
      className={styles.stageWrap}
      data-ready={revealReady ? 'true' : 'false'}
      onPointerMove={(event) => {
        updatePointer(event.clientX, event.clientY, true);
      }}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') {
          updatePointer(event.clientX, event.clientY, true);
        }
      }}
      onPointerLeave={() => {
        updatePointer(0, 0, false);
      }}
      onPointerCancel={() => {
        updatePointer(0, 0, false);
      }}
    >
      <h1 className="sr-only">
        {firstName} {lastName}
      </h1>
      <canvas ref={canvasRef} aria-hidden="true" className={styles.canvas} />
    </div>
  );
}
