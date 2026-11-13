import { useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import type { PavilionWorldBounds } from '../galleryLayout.ts';
import { createMergedBoxesGeometry } from '../architecturalGeometry.ts';

interface LimestoneCraftRoomProps {
  readonly world: PavilionWorldBounds;
  readonly craftWallMaterial: THREE.ShaderMaterial;
  readonly limestoneMaterial: THREE.ShaderMaterial;
  readonly showBenchAndJamb: boolean;
}

/**
 * Estancia III (Muro de Caliza / Oficio):
 * muro en transicion continua de esmalte vitreo a piedra caliza mate banada por rebote de agua,
 * cerrado por banco monolitico y pilastra de umbral hacia el Patinillo.
 */
export function LimestoneCraftRoom({
  world,
  craftWallMaterial,
  limestoneMaterial,
  showBenchAndJamb,
}: LimestoneCraftRoomProps) {
  const craftSpan = world.craftEndX - world.craftStartX;
  const craftCenterX = (world.craftStartX + world.craftEndX) * 0.5;

  const monolithGeometry = useMemo(() => {
    const wallWidth = craftSpan;
    return createMergedBoxesGeometry([
      // Banco bajo en piedra caliza calada frente al muro de oficio
      {
        size: [wallWidth * 0.62, 0.44, 0.92],
        offset: [0.35, -0.14, 0.52],
      },
      // Pilastra vertical de umbral marcando el paso entre piedra seca (III) y patinillo (IV)
      {
        size: [0.36, world.wallHeight, 0.28],
        offset: [wallWidth * 0.5 - 0.18, world.wallCenterY, 0.1],
      },
    ]);
  }, [craftSpan, world.wallCenterY, world.wallHeight]);

  useEffect(() => {
    return () => {
      monolithGeometry.dispose();
    };
  }, [monolithGeometry]);

  return (
    <group name="estancia-3-muro-caliza">
      <mesh
        position={[craftCenterX, world.wallCenterY, world.northWallZ]}
        material={craftWallMaterial}
      >
        <planeGeometry args={[craftSpan, world.wallHeight]} />
      </mesh>

      {showBenchAndJamb ? (
        <mesh
          position={[craftCenterX, 0, world.northWallZ]}
          geometry={monolithGeometry}
          material={limestoneMaterial}
        />
      ) : null}
    </group>
  );
}
