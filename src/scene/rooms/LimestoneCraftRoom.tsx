import { useEffect, useMemo } from 'react';
import type * as THREE from 'three';
import type { PaletteDefinition } from '../../config/theme.config.ts';
import type { PavilionWorldBounds } from '../galleryLayout.ts';
import { createMergedBoxesGeometry } from '../architecturalGeometry.ts';
import { TranslucentTileScreen } from '../components/TranslucentTileScreen.tsx';

interface LimestoneCraftRoomProps {
  readonly world: PavilionWorldBounds;
  readonly palette: PaletteDefinition;
  readonly travertineMaterial: THREE.Material;
  readonly basaltMaterial: THREE.Material;
  readonly bronzeMaterial: THREE.Material;
  readonly blockMaterial: THREE.ShaderMaterial;
  readonly castShadows: boolean;
}

/**
 * Estancia III — Muro de Caliza y Materia:
 * Transicion tactil hacia un muro monolitico de travertino calido sombreado,
 * esculpido por luz rasante localizada y el rebote tenue del espejo de agua oscura.
 */
export function LimestoneCraftRoom({
  world,
  palette,
  travertineMaterial,
  basaltMaterial,
  bronzeMaterial,
  blockMaterial,
  castShadows,
}: LimestoneCraftRoomProps) {
  const craftSpan = world.craftEndX - world.craftStartX;
  const craftCenterX = (world.craftStartX + world.craftEndX) * 0.5;

  const { travertineMonolithGeometry, basaltRevealGeometry } = useMemo(() => {
    const travGeom = createMergedBoxesGeometry([
      // Gran muro principal de travertino tallado
      {
        size: [craftSpan, world.wallHeight, 0.44],
        offset: [0, world.wallCenterY, world.northWallZ - 0.16],
      },
      // Sillares salientes creando ritmo tactil bajo luz rasante
      {
        size: [craftSpan * 0.58, 1.35, 0.16],
        offset: [0.35, 1.75, world.northWallZ + 0.12],
      },
      // Banco monolitico de travertino suspendido sobre el borde del agua
      {
        size: [craftSpan * 0.54, 0.34, 0.96],
        offset: [0.28, 0.18, world.northWallZ + 0.72],
      },
    ]);

    const revGeom = createMergedBoxesGeometry([
      // Juntas de sombra horizontales profundas en bronce/basalto
      {
        size: [craftSpan * 0.78, 0.04, 0.08],
        offset: [0.2, 2.52, world.northWallZ + 0.18],
      },
      {
        size: [craftSpan * 0.78, 0.04, 0.08],
        offset: [0.2, 1.02, world.northWallZ + 0.18],
      },
      // Pilastra oscura de umbral entre Caliza (III) y Patio del Ocaso (IV)
      {
        size: [0.44, world.wallHeight, 0.58],
        offset: [craftSpan * 0.5 - 0.22, world.wallCenterY, world.northWallZ + 0.06],
      },
      // Losa de cubierta para contener la penumbra
      {
        size: [craftSpan + 0.4, 0.34, 4.9],
        offset: [0, world.ceilingY, 0.35],
      },
    ]);

    return {
      travertineMonolithGeometry: travGeom,
      basaltRevealGeometry: revGeom,
    };
  }, [craftSpan, world.ceilingY, world.northWallZ, world.wallCenterY, world.wallHeight]);

  useEffect(() => {
    return () => {
      travertineMonolithGeometry.dispose();
      basaltRevealGeometry.dispose();
    };
  }, [basaltRevealGeometry, travertineMonolithGeometry]);

  return (
    <group name="estancia-3-muro-caliza-materia" position={[craftCenterX, 0, 0]}>
      <mesh
        geometry={travertineMonolithGeometry}
        material={travertineMaterial}
        castShadow={castShadows}
        receiveShadow
      />
      <mesh
        geometry={basaltRevealGeometry}
        material={basaltMaterial}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Tronera vertical estrecha de bloques vitreos en el contrafuerte derecho */}
      <TranslucentTileScreen
        name="craft-clerestory-slit"
        position={[craftSpan * 0.34, 2.38, world.northWallZ + 0.18]}
        columns={2}
        rows={6}
        blockWidth={0.32}
        blockHeight={0.44}
        blockDepth={0.12}
        mullionThickness={0.036}
        frameDepth={0.22}
        frameBorder={0.09}
        castFrameShadow={false}
        frameMaterial={bronzeMaterial}
        blockMaterial={blockMaterial}
      />

      {/* Luz rasante acotada al relieve de travertino (sin sombra ni SpotLight adicional) */}
      <pointLight
        position={[1.95, 3.15, -0.35]}
        color={palette.shader.sunColor}
        intensity={18}
        distance={8.5}
        decay={1.35}
        castShadow={false}
      />
    </group>
  );
}
