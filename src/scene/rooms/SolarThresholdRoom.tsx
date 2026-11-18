import { useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import type { PavilionWorldBounds } from '../galleryLayout.ts';
import { createMergedBoxesGeometry } from '../architecturalGeometry.ts';
import { TranslucentTileScreen } from '../components/TranslucentTileScreen.tsx';

interface SolarThresholdRoomProps {
  readonly world: PavilionWorldBounds;
  readonly basaltMaterial: THREE.Material;
  readonly bronzeMaterial: THREE.Material;
  readonly blockMaterial: THREE.ShaderMaterial;
  readonly castShadows: boolean;
}

/**
 * Estancia I — Umbral de Luz Filtrada:
 * Pasaje estrecho y alto en basalto volcanico oscuro (90 % penumbra) perforado por una
 * celosia monumental de bloques vitreos translúcidos 3D que filtra el sol rasante (22 deg).
 */
export function SolarThresholdRoom({
  world,
  basaltMaterial,
  bronzeMaterial,
  blockMaterial,
  castShadows,
}: SolarThresholdRoomProps) {
  // Geometria monolitica del pasaje con vano real abierto para la celosia de luz
  const thresholdMasonryGeometry = useMemo(() => {
    const leftPierWidth = 1.35; // -2.85 -> -1.50
    const rightPierWidth = 2.65; // +2.00 -> +4.65
    const apertureWidth = 3.5; // -1.50 -> +2.00
    const wallThick = 0.46;

    return createMergedBoxesGeometry([
      // Muro cierre oeste del santuario
      {
        size: [0.52, world.wallHeight, world.basinDepth],
        offset: [world.westWallX - 0.18, world.wallCenterY, world.basinCenterZ],
      },
      // Pilar monolitico izquierdo flanqueando la celosia
      {
        size: [leftPierWidth, world.wallHeight, wallThick],
        offset: [world.westWallX + leftPierWidth * 0.5, world.wallCenterY, world.northWallZ],
      },
      // Gran machon separador entre Estancia I (Umbral) y Estancia II (Sala del Espejo)
      {
        size: [rightPierWidth, world.wallHeight, wallThick + 0.14],
        offset: [2.0 + rightPierWidth * 0.5, world.wallCenterY, world.northWallZ],
      },
      // Dintel superior sobre el vano de la celosia
      {
        size: [apertureWidth, 0.96, wallThick + 0.1],
        offset: [0.25, 4.74, world.northWallZ],
      },
      // Antepecho bajo sumergido bajo la celosia
      {
        size: [apertureWidth, 0.58, wallThick + 0.06],
        offset: [0.25, -0.03, world.northWallZ],
      },
      // Pilar monolitico en primer plano izquierdo (crea penumbra y sombra profunda para el titular)
      {
        size: [1.35, world.wallHeight + 0.2, 1.45],
        offset: [-1.75, world.wallCenterY, 2.15],
      },
      // Losa de cubierta pesada en el umbral
      {
        size: [7.6, 0.36, 4.9],
        offset: [0.95, world.ceilingY, 0.4],
      },
      // Peldaño basaltico sumergido en el espejo de agua recibiendo la luz coloreada proyectada
      {
        size: [3.2, 0.36, 1.5],
        offset: [1.35, -0.1, 1.55],
      },
    ]);
  }, [world.basinCenterZ, world.basinDepth, world.ceilingY, world.northWallZ, world.wallCenterY, world.wallHeight, world.westWallX]);

  useEffect(() => {
    return () => {
      thresholdMasonryGeometry.dispose();
    };
  }, [thresholdMasonryGeometry]);

  return (
    <group name="estancia-1-umbral-luz-filtrada">
      <mesh
        geometry={thresholdMasonryGeometry}
        material={basaltMaterial}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Celosia 3D de bloques vitreos biselados en el vano abierto del umbral */}
      <TranslucentTileScreen
        name="threshold-translucent-lattice"
        position={[0.25, 2.26, world.northWallZ + 0.04]}
        columns={5}
        rows={7}
        blockWidth={0.6}
        blockHeight={0.48}
        blockDepth={0.14}
        mullionThickness={0.046}
        frameDepth={0.34}
        frameBorder={0.14}
        castFrameShadow={castShadows}
        frameMaterial={bronzeMaterial}
        blockMaterial={blockMaterial}
      />
    </group>
  );
}
