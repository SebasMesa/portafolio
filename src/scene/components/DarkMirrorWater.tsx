import type * as THREE from 'three';
import type { PavilionWorldBounds } from '../galleryLayout.ts';
import type { CursorPhysicsController } from '../CursorPhysicsBridge.tsx';

interface DarkMirrorWaterProps {
  readonly world: PavilionWorldBounds;
  readonly waterMaterial: THREE.ShaderMaterial;
  readonly basaltMaterial: THREE.Material;
  readonly subdivisionsX: number;
  readonly subdivisionsZ: number;
  readonly physics: CursorPhysicsController;
}

/**
 * Lamina de agua mineral oscura (espejo obsidiana) a ras del suelo monolitico.
 * Refleja los bloques luminosos y proyecta causticas cromaticas solo bajo los haces solares.
 */
export function DarkMirrorWater({
  world,
  waterMaterial,
  basaltMaterial,
  subdivisionsX,
  subdivisionsZ,
  physics,
}: DarkMirrorWaterProps) {
  return (
    <group name="dark-mirror-basin">
      {/* Lecho de piedra basaltica oscura sumergida */}
      <mesh
        position={[world.canalCenterX, world.floorY, world.basinCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={basaltMaterial}
        receiveShadow
      >
        <planeGeometry args={[world.canalWidth, world.basinDepth]} />
      </mesh>

      {/* Espejo de agua oscura interactiva con ondas de cursor */}
      <mesh
        position={[world.canalCenterX, world.waterLevel, world.basinCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        material={waterMaterial}
        onPointerMove={physics.onPointerMove}
        onPointerDown={physics.onPointerDown}
      >
        <planeGeometry
          args={[world.canalWidth, world.basinDepth, subdivisionsX, subdivisionsZ]}
        />
      </mesh>
    </group>
  );
}
