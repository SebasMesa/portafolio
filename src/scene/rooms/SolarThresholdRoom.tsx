import type * as THREE from 'three';
import type { PavilionWorldBounds } from '../galleryLayout.ts';
import type { CursorPhysicsController } from '../CursorPhysicsBridge.tsx';

interface SolarThresholdRoomProps {
  readonly world: PavilionWorldBounds;
  readonly northWallMaterial: THREE.ShaderMaterial;
  readonly westWallMaterial: THREE.ShaderMaterial;
  readonly poolFloorMaterial: THREE.ShaderMaterial;
  readonly limestoneMaterial: THREE.ShaderMaterial;
  readonly waterMaterial: THREE.ShaderMaterial;
  readonly waterSubdivisionsX: number;
  readonly waterSubdivisionsZ: number;
  readonly showPilaster: boolean;
  readonly physics: CursorPhysicsController;
}

/**
 * Estancia I (Umbral Solar) + carcasa hidraulica continua del pabellon:
 * esquina de azulejo vitreo macro, bordillo de piedra caliza y lamina de agua interactiva.
 */
export function SolarThresholdRoom({
  world,
  northWallMaterial,
  westWallMaterial,
  poolFloorMaterial,
  limestoneMaterial,
  waterMaterial,
  waterSubdivisionsX,
  waterSubdivisionsZ,
  showPilaster,
  physics,
}: SolarThresholdRoomProps) {
  return (
    <group name="estancia-1-umbral-solar">
      {/* Muro norte ceramico continuo hasta el umbral de Estancia III */}
      <mesh
        position={[world.tiledNorthWallCenterX, world.wallCenterY, world.northWallZ]}
        material={northWallMaterial}
      >
        <planeGeometry args={[world.tiledNorthWallWidth, world.wallHeight]} />
      </mesh>

      {/* Muro lateral oeste en esquina arquitectonica de entrada */}
      <mesh
        position={[world.westWallX, world.wallCenterY, world.basinCenterZ]}
        rotation={[0, Math.PI / 2, 0]}
        material={westWallMaterial}
      >
        <planeGeometry args={[world.basinDepth, world.wallHeight]} />
      </mesh>

      {/* Fondo sumergido continuo del estanque desde Estancia I hasta Patinillo */}
      <mesh
        position={[world.canalCenterX, world.floorY, world.basinCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={poolFloorMaterial}
      >
        <planeGeometry args={[world.canalWidth, world.basinDepth]} />
      </mesh>

      {/* Bordillo inicial de piedra caliza calada en Estancia I */}
      <mesh position={[2.05, -0.1, 1.72]} material={limestoneMaterial}>
        <boxGeometry args={[3.4, 0.52, 1.65]} />
      </mesh>

      {/* Pilastra caliza de esquina (omitida en tier low para proteger <= 12 draw calls) */}
      {showPilaster ? (
        <mesh position={[-2.08, world.wallCenterY, -1.58]} material={limestoneMaterial}>
          <boxGeometry args={[0.24, world.wallHeight, 0.24]} />
        </mesh>
      ) : null}

      {/* Lamina translucida continua de agua interactiva */}
      <mesh
        position={[world.canalCenterX, world.waterLevel, world.basinCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={waterMaterial}
        onPointerMove={physics.onPointerMove}
        onPointerDown={physics.onPointerDown}
      >
        <planeGeometry
          args={[world.canalWidth, world.basinDepth, waterSubdivisionsX, waterSubdivisionsZ]}
        />
      </mesh>
    </group>
  );
}
