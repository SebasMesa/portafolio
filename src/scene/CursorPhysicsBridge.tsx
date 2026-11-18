import { useCallback, useMemo, useRef, type RefObject } from 'react';
import * as THREE from 'three';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { emitAcousticPulse } from '../audio/audioBridge.ts';
import {
  createRippleRing,
  MAX_RIPPLE_COUNT,
  type RippleSyncTarget,
} from '../shaders/materialRegistry.ts';

export type { RippleSyncTarget } from '../shaders/materialRegistry.ts';

export interface CursorPhysicsController {
  readonly onPointerMove: (event: ThreeEvent<PointerEvent>) => void;
  readonly onPointerDown: (event: ThreeEvent<PointerEvent>) => void;
  readonly syncUniformTargets: (targets: readonly RippleSyncTarget[]) => void;
}

interface CursorSimState {
  readonly ripples: THREE.Vector4[];
  readonly pointerBias: THREE.Vector2;
  readonly targetBias: THREE.Vector2;
  readonly lastWorldPoint: THREE.Vector2;
  writeIndex: number;
  lastSpawnAt: number;
}

interface CursorPhysicsOptions {
  readonly maxRipples: number;
  readonly reducedMotion: boolean;
  readonly elapsedRef: RefObject<number>;
}

function createInitialSimState(): CursorSimState {
  return {
    ripples: createRippleRing(),
    pointerBias: new THREE.Vector2(0, 0),
    targetBias: new THREE.Vector2(0, 0),
    lastWorldPoint: new THREE.Vector2(0, 0),
    writeIndex: 0,
    lastSpawnAt: -1,
  };
}

/**
 * Puente de fisica de cursor sin asignaciones por fotograma ni lecturas de ref en render.
 * Gestiona un anillo prealocado de hasta 6 impulsos en el espejo de agua + sesgo solar suavizado.
 */
export function useCursorPhysicsBridge(options: CursorPhysicsOptions): CursorPhysicsController {
  const simRef = useRef<CursorSimState | null>(null);

  const getSim = useCallback((): CursorSimState => {
    simRef.current ??= createInitialSimState();
    return simRef.current;
  }, []);

  const pushRipple = useCallback(
    (worldX: number, worldZ: number, strength: number) => {
      if (options.reducedMotion || options.maxRipples <= 0) return;
      const sim = getSim();
      const slot = sim.ripples[sim.writeIndex];
      if (!slot) return;
      slot.set(worldX, worldZ, options.elapsedRef.current, strength);
      sim.writeIndex = (sim.writeIndex + 1) % Math.min(options.maxRipples, MAX_RIPPLE_COUNT);
    },
    [getSim, options.elapsedRef, options.maxRipples, options.reducedMotion],
  );

  const onPointerMove = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (options.reducedMotion) return;
      const sim = getSim();
      sim.targetBias.set(
        THREE.MathUtils.clamp(event.pointer.x, -1, 1),
        THREE.MathUtils.clamp(event.pointer.y, -1, 1),
      );

      if (options.maxRipples <= 0) return;
      const now = options.elapsedRef.current;
      const dx = event.point.x - sim.lastWorldPoint.x;
      const dz = event.point.z - sim.lastWorldPoint.y;
      const distSq = dx * dx + dz * dz;

      if (now - sim.lastSpawnAt >= 0.14 && distSq >= 0.015) {
        sim.lastSpawnAt = now;
        sim.lastWorldPoint.set(event.point.x, event.point.z);
        pushRipple(event.point.x, event.point.z, 0.52);
      }
    },
    [getSim, options.elapsedRef, options.maxRipples, options.reducedMotion, pushRipple],
  );

  const onPointerDown = useCallback(
    (event: ThreeEvent<PointerEvent>) => {
      if (options.reducedMotion || options.maxRipples <= 0) return;
      const sim = getSim();
      sim.lastSpawnAt = options.elapsedRef.current;
      sim.lastWorldPoint.set(event.point.x, event.point.z);
      pushRipple(event.point.x, event.point.z, 1.0);
      emitAcousticPulse('water');
    },
    [getSim, options.elapsedRef, options.maxRipples, options.reducedMotion, pushRipple],
  );

  useFrame((_, delta) => {
    const sim = getSim();
    if (options.reducedMotion) {
      sim.pointerBias.set(0, 0);
      sim.targetBias.set(0, 0);
      return;
    }
    const alpha = 1 - Math.exp(-delta * 6.5);
    sim.pointerBias.lerp(sim.targetBias, alpha);
  });

  const syncUniformTargets = useCallback(
    (targets: readonly RippleSyncTarget[]) => {
      const sim = getSim();
      for (const target of targets) {
        target.uPointerBias.value.copy(sim.pointerBias);
        if (!target.uRipples) continue;
        const destArray = target.uRipples.value;
        for (let i = 0; i < MAX_RIPPLE_COUNT; i += 1) {
          const src = sim.ripples[i];
          const dst = destArray[i];
          if (src && dst) {
            dst.copy(src);
          }
        }
      }
    },
    [getSim],
  );

  return useMemo(
    () => ({
      onPointerMove,
      onPointerDown,
      syncUniformTargets,
    }),
    [onPointerDown, onPointerMove, syncUniformTargets],
  );
}
