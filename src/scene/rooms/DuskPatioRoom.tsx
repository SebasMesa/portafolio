import { useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import type { PavilionWorldBounds } from '../galleryLayout.ts';
import { createCornerTileWallsGeometry } from '../architecturalGeometry.ts';

interface DuskPatioRoomProps {
  readonly world: PavilionWorldBounds;
  readonly duskWallMaterial: THREE.ShaderMaterial;
  readonly limestoneMaterial: THREE.ShaderMaterial;
  readonly showSillCap: boolean;
}

/**
 * Estancia IV (Patinillo de Contacto):
 * recinto final al ocaso (9 deg) con testero ceramico en esquina y brocal sumergido
 * iluminado por la luminaria mineral bajo el esmalte.
 */
export function DuskPatioRoom({
  world,
  duskWallMaterial,
  limestoneMaterial,
  showSillCap,
}: DuskPatioRoomProps) {
  const duskSpan = world.duskEndWallX - world.duskStartX;
  const duskBackCenterX = (world.duskStartX + world.duskEndWallX) * 0.5;

  const cornerWallGeometry = useMemo(
    () =>
      createCornerTileWallsGeometry(
        [
          {
            width: duskSpan,
            height: world.wallHeight,
            position: [duskBackCenterX, world.wallCenterY, world.northWallZ],
            rotationY: 0,
          },
          {
            width: world.basinDepth,
            height: world.wallHeight,
            position: [world.duskEndWallX, world.wallCenterY, world.basinCenterZ],
            rotationY: -Math.PI / 2,
          },
        ],
        0.4,
      ),
    [
      duskBackCenterX,
      duskSpan,
      world.basinCenterZ,
      world.basinDepth,
      world.duskEndWallX,
      world.northWallZ,
      world.wallCenterY,
      world.wallHeight,
    ],
  );

  useEffect(() => {
    return () => {
      cornerWallGeometry.dispose();
    };
  }, [cornerWallGeometry]);

  return (
    <group name="estancia-4-patinillo-ocaso">
      <mesh geometry={cornerWallGeometry} material={duskWallMaterial} />

      {showSillCap ? (
        <mesh
          position={[world.duskEndWallX - 0.52, -0.08, world.basinCenterZ + 0.15]}
          material={limestoneMaterial}
        >
          <boxGeometry args={[0.96, 0.42, world.basinDepth * 0.72]} />
        </mesh>
      ) : null}
    </group>
  );
}
