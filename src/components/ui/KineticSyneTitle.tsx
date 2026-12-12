import { useEffect, useMemo, useRef } from 'react';
import { FRAME_INPUT } from '../../motion/atmosphereStore.ts';
import { registerHeroTitleCallback } from '../../motion/scrollRuntime.ts';
import { expDecay } from '../../webgl/opticalMath.ts';
import {
  clampWeight,
  computeGlyphProximityTarget,
  computeRippleImpulse,
} from './syneWaveMath.ts';
import styles from './KineticSyneTitle.module.css';

interface KineticSyneTitleProps {
  readonly firstName: string;
  readonly lastName: string;
  readonly reducedMotion: boolean;
  readonly revealReady: boolean;
  readonly onTitleClick?: () => void;
}

interface GlyphSpec {
  readonly char: string;
  readonly index: number;
  readonly line: 0 | 1;
  readonly restWeight: number;
}

const FIRST_LINE_REST_WEIGHT = 760;
const SECOND_LINE_REST_WEIGHT = 580;

/**
 * Tipografía artística cinética en Syne Variable (eje continuo `wght` 400–800):
 * - En reposo: contraste escultórico entre "Sebastian" (740) y "Mesa" (500) en vectores nativos HiDPI.
 * - Al recorrer con el puntero: onda líquida de peso/anchura con resortes por glifo,
 *   flotación suave y destello prismático sutil proporcional a la velocidad.
 * - Al hacer clic: pulso elástico radial a través de todas las letras.
 */
export function KineticSyneTitle({
  firstName,
  lastName,
  reducedMotion,
  revealReady,
  onTitleClick,
}: KineticSyneTitleProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const glyphRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const glyphs = useMemo<readonly GlyphSpec[]>(() => {
    const list: GlyphSpec[] = [];
    let idx = 0;
    for (const ch of Array.from(firstName)) {
      list.push({ char: ch, index: idx, line: 0, restWeight: FIRST_LINE_REST_WEIGHT });
      idx += 1;
    }
    for (const ch of Array.from(lastName)) {
      list.push({ char: ch, index: idx, line: 1, restWeight: SECOND_LINE_REST_WEIGHT });
      idx += 1;
    }
    return list;
  }, [firstName, lastName]);

  const firstLineGlyphs = useMemo(() => glyphs.filter((g) => g.line === 0), [glyphs]);
  const secondLineGlyphs = useMemo(() => glyphs.filter((g) => g.line === 1), [glyphs]);

  // Estado cinético fuera de React (cero re-renders y cero allocations en el reloj rAF)
  const physicsRef = useRef<{
    centersX: Float32Array;
    centersY: Float32Array;
    curWeight: Float32Array;
    velWeight: Float32Array;
    curLift: Float32Array;
    curTilt: Float32Array;
    curEnergy: Float32Array;
    pointerX: number;
    pointerY: number;
    prevPointerX: number;
    pointerVx: number;
    pointerActive: boolean;
    rippleOrigin: number;
    rippleStartSec: number;
    lastPulseVal: number;
    curOverdrive: number;
    isVisible: boolean;
    dirty: boolean;
    clockSec: number;
  } | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      registerHeroTitleCallback(null);
      return;
    }

    const stage = stageRef.current;
    if (stage === null) return;

    const count = glyphs.length;
    const curWeight = new Float32Array(count);
    for (let i = 0; i < count; i += 1) {
      curWeight[i] = glyphs[i]?.restWeight ?? FIRST_LINE_REST_WEIGHT;
    }

    const state = {
      centersX: new Float32Array(count),
      centersY: new Float32Array(count),
      curWeight,
      velWeight: new Float32Array(count),
      curLift: new Float32Array(count),
      curTilt: new Float32Array(count),
      curEnergy: new Float32Array(count),
      pointerX: -9999,
      pointerY: -9999,
      prevPointerX: -9999,
      pointerVx: 0,
      pointerActive: false,
      rippleOrigin: -1,
      rippleStartSec: -10,
      lastPulseVal: 0,
      curOverdrive: 0,
      isVisible: true,
      dirty: false,
      clockSec: 0,
    };
    physicsRef.current = state;

    const measureCenters = () => {
      const stageRect = stage.getBoundingClientRect();
      for (let i = 0; i < count; i += 1) {
        const el = glyphRefs.current[i];
        if (el === null || el === undefined) continue;
        const rect = el.getBoundingClientRect();
        state.centersX[i] = rect.left - stageRect.left + rect.width * 0.5;
        state.centersY[i] = rect.top - stageRect.top + rect.height * 0.5;
      }
    };

    let cancelled = false;
    const initMeasure = async () => {
      try {
        await document.fonts.ready;
        await document.fonts.load("700 64px 'Syne'");
      } catch {
        // Fallback silencioso si la API Font Loading no responde
      }
      if (!cancelled) {
        measureCenters();
      }
    };
    void initMeasure();

    const resizeObserver = new ResizeObserver(() => {
      measureCenters();
    });
    resizeObserver.observe(stage);

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry !== undefined) {
          state.isVisible = entry.isIntersecting;
        }
      },
      { threshold: 0.01 },
    );
    io.observe(stage);

    const tick = (elapsedSec: number, dtSec: number) => {
      state.clockSec = elapsedSec;
      if (!state.isVisible) return;

      const safeDt = Math.min(Math.max(dtSec, 0.001), 0.05);
      const prevOverdrive = state.curOverdrive;
      state.curOverdrive = expDecay(state.curOverdrive, FRAME_INPUT.easterOverdrive, 4.5, safeDt);
      const overdriveMoving =
        Math.abs(state.curOverdrive - prevOverdrive) > 0.0008 || state.curOverdrive > 0.01;

      if (FRAME_INPUT.easterPulse > state.lastPulseVal + 0.25) {
        state.rippleOrigin = Math.floor(count * 0.5);
        state.rippleStartSec = elapsedSec;
        state.dirty = true;
      }
      state.lastPulseVal = FRAME_INPUT.easterPulse;

      const rippleElapsed = elapsedSec - state.rippleStartSec;
      const rippleActive = state.rippleOrigin >= 0 && rippleElapsed >= 0 && rippleElapsed <= 1.25;

      if (!state.pointerActive && !rippleActive && !state.dirty && !overdriveMoving) {
        return;
      }

      const stageWidth = Math.max(stage.clientWidth, 1);
      const radiusPx = stageWidth < 520 ? 105 : 195;
      const frameScale = safeDt * 60;
      const springStiffness = 0.16 * frameScale;
      const springDamping = Math.pow(0.76, frameScale);

      state.pointerVx *= Math.exp(-safeDt * 9.5);
      const clampedVx = Math.min(Math.max(state.pointerVx, -28), 28);

      let maxActivity = 0;

      for (let i = 0; i < count; i += 1) {
        const el = glyphRefs.current[i];
        const spec = glyphs[i];
        if (el === null || el === undefined || spec === undefined) continue;

        let targetWeight = spec.restWeight;
        let targetLift = 0;
        let targetEnergy = 0;

        if (state.pointerActive) {
          const dx = (state.centersX[i] ?? 0) - state.pointerX;
          const dy = (state.centersY[i] ?? 0) - state.pointerY;
          const dist = Math.hypot(dx, dy);
          const prox = computeGlyphProximityTarget(dist, radiusPx, spec.restWeight);
          targetWeight = prox.weight;
          targetLift = prox.liftPx;
          targetEnergy = prox.energy;
        }

        if (rippleActive) {
          const rip = computeRippleImpulse(i, state.rippleOrigin, rippleElapsed);
          if (rip > 0.004) {
            targetWeight = clampWeight(targetWeight + (800 - targetWeight) * rip * 0.92);
            targetLift = Math.max(targetLift, rip * 10.5);
            targetEnergy = Math.max(targetEnergy, rip);
          }
        }

        const prevW = state.curWeight[i] ?? spec.restWeight;
        let velW = state.velWeight[i] ?? 0;
        velW = (velW + (targetWeight - prevW) * springStiffness) * springDamping;
        const nextW = clampWeight(prevW + velW);

        const nextLift = expDecay(state.curLift[i] ?? 0, targetLift, 11.0, safeDt);
        const targetTilt = targetEnergy * clampedVx * 0.14;
        const nextTilt = expDecay(state.curTilt[i] ?? 0, targetTilt, 10.0, safeDt);
        const nextEnergy = expDecay(state.curEnergy[i] ?? 0, targetEnergy, 9.0, safeDt);

        state.curWeight[i] = nextW;
        state.velWeight[i] = velW;
        state.curLift[i] = nextLift;
        state.curTilt[i] = nextTilt;
        state.curEnergy[i] = nextEnergy;

        const deltaRest =
          Math.abs(nextW - spec.restWeight) +
          Math.abs(velW) * 4 +
          Math.abs(nextLift) * 8 +
          Math.abs(nextTilt) * 10 +
          nextEnergy * 20;
        if (deltaRest > maxActivity) {
          maxActivity = deltaRest;
        }

        el.style.fontVariationSettings = `'wght' ${nextW.toFixed(1)}`;
        el.style.transform =
          nextLift > 0.05 || Math.abs(nextTilt) > 0.03
            ? `translate3d(0, ${(-nextLift).toFixed(2)}px, 0) rotate(${nextTilt.toFixed(2)}deg)`
            : 'translate3d(0, 0, 0)';

        if (state.curOverdrive > 0.02) {
          const hue = (i * 26 + elapsedSec * 90) % 360;
          el.style.color = `hsl(${hue.toFixed(0)} 74% 34%)`;
          el.style.textShadow = `2px 0 0 hsla(${((hue + 140) % 360).toFixed(0)}, 80%, 42%, ${(0.35 * state.curOverdrive).toFixed(2)})`;
        } else if (nextEnergy > 0.035) {
          const chromaShift = Math.min(Math.abs(clampedVx) * 0.09 + nextEnergy * 1.15, 2.5);
          const alphaEmerald = (nextEnergy * 0.34).toFixed(3);
          const alphaCopper = (nextEnergy * 0.2).toFixed(3);
          el.style.color = `color-mix(in srgb, var(--ink-primary) ${(100 - nextEnergy * 26).toFixed(0)}%, var(--ink-accent))`;
          el.style.textShadow = `${chromaShift.toFixed(2)}px 0 0 rgba(5, 105, 78, ${alphaEmerald}), ${(-chromaShift * 0.72).toFixed(2)}px 0 0 rgba(184, 74, 36, ${alphaCopper})`;
        } else {
          el.style.color = '';
          el.style.textShadow = '';
        }
      }

      if (!state.pointerActive && !rippleActive && maxActivity < 0.35 && !overdriveMoving) {
        for (let i = 0; i < count; i += 1) {
          const el = glyphRefs.current[i];
          const spec = glyphs[i];
          if (el === null || el === undefined || spec === undefined) continue;
          state.curWeight[i] = spec.restWeight;
          state.velWeight[i] = 0;
          state.curLift[i] = 0;
          state.curTilt[i] = 0;
          state.curEnergy[i] = 0;
          el.style.fontVariationSettings = `'wght' ${String(spec.restWeight)}`;
          el.style.transform = '';
          el.style.color = '';
          el.style.textShadow = '';
        }
        state.dirty = false;
      } else {
        state.dirty = true;
      }
    };

    registerHeroTitleCallback(tick);

    return () => {
      cancelled = true;
      registerHeroTitleCallback(null);
      io.disconnect();
      resizeObserver.disconnect();
      physicsRef.current = null;
    };
  }, [glyphs, reducedMotion]);

  const updatePointer = (clientX: number, clientY: number, active: boolean) => {
    const state = physicsRef.current;
    const stage = stageRef.current;
    if (state === null || stage === null) return;

    if (!active) {
      state.pointerActive = false;
      state.prevPointerX = -9999;
      return;
    }

    const rect = stage.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;

    if (state.pointerActive && state.prevPointerX > -5000) {
      state.pointerVx = localX - state.prevPointerX;
    } else {
      state.pointerVx = 0;
    }

    state.prevPointerX = localX;
    state.pointerX = localX;
    state.pointerY = localY;
    state.pointerActive = true;
    state.dirty = true;
  };

  const triggerGlyphRipple = (glyphIndex: number) => {
    const state = physicsRef.current;
    if (state !== null) {
      state.rippleOrigin = glyphIndex;
      state.rippleStartSec = state.clockSec;
      state.dirty = true;
    }
    onTitleClick?.();
  };

  const renderGlyph = (spec: GlyphSpec) => {
    const delayMs = spec.index * 34;
    return (
      <span key={`${String(spec.line)}-${String(spec.index)}`} className={styles.glyphMask}>
        <span
          className={styles.glyphInner}
          style={{ '--enter-delay': `${String(delayMs)}ms` } as React.CSSProperties}
        >
          <span
            ref={(el) => {
              glyphRefs.current[spec.index] = el;
            }}
            className={styles.glyphChar}
            style={{ '--rest-wght': String(spec.restWeight) } as React.CSSProperties}
            onClick={(event) => {
              event.stopPropagation();
              triggerGlyphRipple(spec.index);
            }}
          >
            {spec.char}
          </span>
        </span>
      </span>
    );
  };

  return (
    <div
      ref={stageRef}
      className={styles.stage}
      data-ready={revealReady ? 'true' : 'false'}
      onPointerMove={(event) => {
        if (event.pointerType === 'touch') return;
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
      <h1
        id="hero-display-heading"
        className={styles.heading}
        aria-label={`${firstName} ${lastName}`}
      >
        <span aria-hidden="true" className={styles.line}>
          {firstLineGlyphs.map(renderGlyph)}
        </span>
        <span
          aria-hidden="true"
          className={[styles.line, styles.lineSecond].filter(Boolean).join(' ')}
        >
          {secondLineGlyphs.map(renderGlyph)}
        </span>
      </h1>
    </div>
  );
}
