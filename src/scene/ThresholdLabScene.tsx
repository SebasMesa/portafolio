import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getActivePalette } from '../config/theme.config.ts';
import {
  inspectWebGLRenderer,
  recordRenderStats,
  type QualitySnapshot,
} from '../config/quality.config.ts';
import {
  createCeramicMaterial,
  createWaterMaterial,
  type CeramicUniforms,
  type WaterUniforms,
} from '../shaders/materialRegistry.ts';
import { useCursorPhysicsBridge } from './CursorPhysicsBridge.tsx';

interface ThresholdLabSceneProps {
  readonly quality: QualitySnapshot;
  readonly onFirstFrame: () => void;
}

const WATER_LEVEL = 0.0;
const BASE_CAMERA_POS = new THREE.Vector3(1.52, 1.24, 3.25);
const BASE_CAMERA_TARGET = new THREE.Vector3(-0.24, 0.28, -0.35);

type UniformTarget = CeramicUniforms | WaterUniforms;

/**
 * Estudio macro-arquitectonico de Estancia I (Umbral Solar):
 * rincon ceramico vitreo + muro en angulo + fondo de estanque + bordillo de caliza + lamina de agua.
 * Mantiene <= 6 draw calls y 0 FBOs.
 */
export function ThresholdLabScene({ quality, onFirstFrame }: ThresholdLabSceneProps) {
  const palette = getActivePalette();
  const { gl } = useThree();
  const elapsedRef = useRef<number>(0);
  const firstFrameFiredRef = useRef<boolean>(false);
  const lookTargetRef = useRef<THREE.Vector3>(BASE_CAMERA_TARGET.clone());

  const physics = useCursorPhysicsBridge({
    maxRipples: quality.spec.maxRipples,
    reducedMotion: quality.reducedMotion,
    elapsedRef,
  });

  useEffect(() => {
    inspectWebGLRenderer(gl.getContext());
  }, [gl]);

  const resources = useMemo(() => {
    const backWall = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [16, 10],
      waterLevel: WATER_LEVEL,
    });

    const sideWall = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [14, 10],
      waterLevel: WATER_LEVEL,
    });

    const poolFloor = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [16, 14],
      waterLevel: WATER_LEVEL,
    });

    const limestone = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'stone',
      tileScale: [4, 2],
      waterLevel: WATER_LEVEL,
    });

    const water = createWaterMaterial(palette, quality.spec);

    const waterSubdivisions =
      quality.spec.tier === 'high' ? 56 : quality.spec.tier === 'medium' ? 36 : 10;

    const uniformTargets: readonly UniformTarget[] = [
      backWall.uniforms,
      sideWall.uniforms,
      poolFloor.uniforms,
      limestone.uniforms,
      water.uniforms,
    ];

    const syncUniforms = (time: number): void => {
      for (const uniforms of uniformTargets) {
        uniforms.uTime.value = time;
      }
    };

    const dispose = (): void => {
      backWall.material.dispose();
      sideWall.material.dispose();
      poolFloor.material.dispose();
      limestone.material.dispose();
      water.material.dispose();
    };

    return {
      backWall,
      sideWall,
      poolFloor,
      limestone,
      water,
      waterSubdivisions,
      uniformTargets,
      syncUniforms,
      dispose,
    };
  }, [palette, quality.spec]);

  useFrame((state, delta) => {
    if (!quality.reducedMotion) {
      elapsedRef.current += Math.min(delta, 0.05);
    } else {
      elapsedRef.current = 0;
    }

    const t = elapsedRef.current;
    resources.syncUniforms(t);
    physics.syncUniformTargets(resources.uniformTargets);

    const activeCamera = state.camera;
    if (quality.reducedMotion) {
      activeCamera.position.copy(BASE_CAMERA_POS);
      activeCamera.lookAt(BASE_CAMERA_TARGET);
    } else {
      const targetX = BASE_CAMERA_POS.x + state.pointer.x * 0.09 + Math.sin(t * 0.22) * 0.03;
      const targetY = BASE_CAMERA_POS.y + state.pointer.y * 0.06 + Math.cos(t * 0.18) * 0.02;
      const ease = 1 - Math.exp(-delta * 3.5);
      activeCamera.position.x = THREE.MathUtils.lerp(activeCamera.position.x, targetX, ease);
      activeCamera.position.y = THREE.MathUtils.lerp(activeCamera.position.y, targetY, ease);
      activeCamera.position.z = BASE_CAMERA_POS.z;
      lookTargetRef.current.copy(BASE_CAMERA_TARGET);
      activeCamera.lookAt(lookTargetRef.current);
    }

    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      onFirstFrame();
    }

    recordRenderStats(
      delta,
      state.gl.info.render.calls,
      state.gl.info.render.triangles,
      state.viewport.dpr,
    );
  });

  useEffect(() => {
    return () => {
      resources.dispose();
    };
  }, [resources]);

  return (
    <group name="estancia-1-umbral-solar">
      <color attach="background" args={[palette.tokens.stone]} />

      {/* Draw call 1: Muro trasero de azulejo vitreo semi-translucido (modulo 0.40 m) */}
      <mesh position={[1.05, 1.66, -1.65]} material={resources.backWall.material}>
        <planeGeometry args={[6.4, 4.0]} />
      </mesh>

      {/* Draw call 2: Muro lateral en esquina arquitectonica (luz rasante sobre biseles) */}
      <mesh
        position={[-2.15, 1.66, 1.15]}
        rotation={[0, Math.PI / 2, 0]}
        material={resources.sideWall.material}
      >
        <planeGeometry args={[5.6, 4.0]} />
      </mesh>

      {/* Draw call 3: Fondo sumergido del estanque con causticas solares */}
      <mesh
        position={[1.05, -0.34, 1.15]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={resources.poolFloor.material}
      >
        <planeGeometry args={[6.4, 5.6]} />
      </mesh>

      {/* Draw call 4: Bordillo / escalon de piedra caliza calada emergiendo sobre la cota de agua */}
      <mesh position={[2.05, -0.1, 1.72]} material={resources.limestone.material}>
        <boxGeometry args={[3.4, 0.52, 1.65]} />
      </mesh>

      {/* Draw call 5: Pilastra caliza en esquina enmarcando el encuentro de muros */}
      <mesh position={[-2.08, 1.66, -1.58]} material={resources.limestone.material}>
        <boxGeometry args={[0.24, 4.0, 0.24]} />
      </mesh>

      {/* Draw call 6: Lamina translucida de agua interactiva */}
      <mesh
        position={[1.05, WATER_LEVEL, 1.15]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={resources.water.material}
        onPointerMove={physics.onPointerMove}
        onPointerDown={physics.onPointerDown}
      >
        <planeGeometry
          args={[6.4, 5.6, resources.waterSubdivisions, resources.waterSubdivisions]}
        />
      </mesh>
    </group>
  );
}
