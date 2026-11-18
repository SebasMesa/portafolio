import { useEffect, useMemo, useRef } from 'react';
import type * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { PaletteDefinition } from '../../config/theme.config.ts';
import { getScrollFrameState } from '../../scroll/scrollStore.ts';
import { createMergedBoxesGeometry } from '../architecturalGeometry.ts';
import {
  resolveScrollStateFromProgress,
  type PavilionLayout,
} from '../galleryLayout.ts';
import { TranslucentTileScreen } from '../components/TranslucentTileScreen.tsx';

interface DuskPatioRoomProps {
  readonly layout: PavilionLayout;
  readonly palette: PaletteDefinition;
  readonly basaltMaterial: THREE.Material;
  readonly bronzeMaterial: THREE.Material;
  readonly duskBlockMaterial: THREE.ShaderMaterial;
  readonly castShadows: boolean;
}

/**
 * Estancia IV — Patio del Ocaso:
 * El sol desciende a 6 deg; el santuario entra en penumbra crepuscular y se encienden
 * luminarias minerales sumergidas bajo los bloques vitreos horizontales del patio,
 * proyectando luz coloreada ascendente sobre los muros oscuros.
 */
export function DuskPatioRoom({
  layout,
  palette,
  basaltMaterial,
  bronzeMaterial,
  duskBlockMaterial,
  castShadows,
}: DuskPatioRoomProps) {
  const { world } = layout;
  const duskSpan = world.duskEndWallX - world.duskStartX;
  const duskCenterX = (world.duskStartX + world.duskEndWallX) * 0.5;
  const pointLightRef = useRef<THREE.PointLight | null>(null);

  const patioGeometry = useMemo(() => {
    return createMergedBoxesGeometry([
      // Muro norte en penumbra crepuscular
      {
        size: [duskSpan + 0.4, world.wallHeight, 0.46],
        offset: [duskCenterX, world.wallCenterY, world.northWallZ - 0.16],
      },
      // Muro testero este de cierre del santuario
      {
        size: [0.5, world.wallHeight, world.basinDepth],
        offset: [world.duskEndWallX + 0.15, world.wallCenterY, world.basinCenterZ],
      },
      // Alero superior de sombra contenida
      {
        size: [duskSpan + 0.4, 0.36, 4.9],
        offset: [duskCenterX, world.ceilingY, 0.35],
      },
      // Plataforma escalonada basaltica emergiendo del espejo de agua alrededor de las luminarias
      {
        size: [3.2, 0.38, 2.35],
        offset: [duskCenterX - 0.15, -0.1, 0.18],
      },
    ]);
  }, [
    duskCenterX,
    duskSpan,
    world.basinCenterZ,
    world.basinDepth,
    world.ceilingY,
    world.duskEndWallX,
    world.northWallZ,
    world.wallCenterY,
    world.wallHeight,
  ]);

  useFrame(() => {
    const light = pointLightRef.current;
    if (!light) return;
    const scroll = getScrollFrameState();
    const { duskFactor } = resolveScrollStateFromProgress(
      layout,
      scroll.progress,
      palette.shader.sunElevationDeg,
    );
    light.intensity = 1.8 + duskFactor * 26.0;
  });

  useEffect(() => {
    return () => {
      patioGeometry.dispose();
    };
  }, [patioGeometry]);

  return (
    <group name="estancia-4-patio-ocaso">
      <mesh
        geometry={patioGeometry}
        material={basaltMaterial}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Reticula horizontal de bloques vitreos 3D iluminados desde abajo por luminaria sumergida */}
      <TranslucentTileScreen
        name="dusk-submerged-glass-basin"
        position={[duskCenterX - 0.15, 0.11, 0.18]}
        rotation={[-Math.PI / 2, 0, 0]}
        columns={4}
        rows={3}
        blockWidth={0.56}
        blockHeight={0.44}
        blockDepth={0.14}
        mullionThickness={0.045}
        frameDepth={0.22}
        frameBorder={0.14}
        castFrameShadow={false}
        frameMaterial={bronzeMaterial}
        blockMaterial={duskBlockMaterial}
      />

      {/* Luminaria mineral ascendente (sin sombra adicional) tenida por ACTIVE_PALETTE */}
      <pointLight
        ref={pointLightRef}
        position={[duskCenterX - 0.15, 0.62, 0.18]}
        color={palette.shader.duskGlowColor}
        intensity={2.0}
        distance={9.5}
        decay={1.6}
        castShadow={false}
      />
    </group>
  );
}
