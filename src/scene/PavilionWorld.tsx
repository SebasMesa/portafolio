import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { getActivePalette } from '../config/theme.config.ts';
import {
  inspectWebGLRenderer,
  recordRenderStats,
  type QualitySnapshot,
} from '../config/quality.config.ts';
import type { Locale } from '../i18n/types.ts';
import {
  createCeramicMaterial,
  createWaterMaterial,
  writeSunDirection,
  type CeramicUniforms,
  type PavilionUniformTarget,
} from '../shaders/materialRegistry.ts';
import { useCursorPhysicsBridge } from './CursorPhysicsBridge.tsx';
import {
  resolveScrollStateFromProgress,
  type PavilionLayout,
} from './galleryLayout.ts';
import { getScrollFrameState } from '../scroll/scrollStore.ts';
import { CameraRig } from './CameraRig.tsx';
import { SolarThresholdRoom } from './rooms/SolarThresholdRoom.tsx';
import { BasinGalleryRoom } from './rooms/BasinGalleryRoom.tsx';
import { LimestoneCraftRoom } from './rooms/LimestoneCraftRoom.tsx';
import { DuskPatioRoom } from './rooms/DuskPatioRoom.tsx';

interface PavilionWorldProps {
  readonly layout: PavilionLayout;
  readonly quality: QualitySnapshot;
  readonly locale: Locale;
  readonly onFirstFrame: () => void;
}

/**
 * Mundo unico continuo del pabellon de 4 estancias:
 * gestiona materiales compartidos WebGL2, evolucion atmosferica solar (24 -> 9 deg),
 * ondas de cursor y sincronia de camara en 0 FBOs.
 */
export function PavilionWorld({ layout, quality, locale, onFirstFrame }: PavilionWorldProps) {
  const palette = getActivePalette();
  const { gl } = useThree();
  const elapsedRef = useRef<number>(0);
  const firstFrameFiredRef = useRef<boolean>(false);

  const physics = useCursorPhysicsBridge({
    maxRipples: quality.spec.maxRipples,
    reducedMotion: quality.reducedMotion,
    elapsedRef,
  });

  useEffect(() => {
    inspectWebGLRenderer(gl.getContext());
  }, [gl]);

  const { world } = layout;

  const resources = useMemo(() => {
    const northWall = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [world.tiledNorthWallWidth / 0.4, world.wallHeight / 0.4],
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      eastWallX: world.duskEndWallX,
    });

    const westWall = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [world.basinDepth / 0.4, world.wallHeight / 0.4],
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      eastWallX: world.duskEndWallX,
    });

    const poolFloor = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [world.canalWidth / 0.4, world.basinDepth / 0.4],
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      eastWallX: world.duskEndWallX,
    });

    const limestone = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'stone',
      tileScale: [4, 2],
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      eastWallX: world.duskEndWallX,
    });

    const bayPlate = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [1, 1],
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      eastWallX: world.duskEndWallX,
      baseStoneFactor: 0.05,
    });

    const craftWall = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [(world.craftEndX - world.craftStartX) / 0.4, world.wallHeight / 0.4],
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      eastWallX: world.duskEndWallX,
      stoneTransitionRange: [world.craftTransitionStartX, world.craftTransitionEndX],
    });

    const duskWall = createCeramicMaterial(palette, quality.spec, {
      materialMode: 'glaze',
      tileScale: [1, 1],
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      eastWallX: world.duskEndWallX,
    });

    const water = createWaterMaterial(palette, quality.spec, {
      duskZoneX: world.duskStartX,
    });

    const waterSubdivisionsX =
      quality.spec.tier === 'high'
        ? Math.min(120, Math.round(world.canalWidth * 4.2))
        : quality.spec.tier === 'medium'
          ? Math.min(72, Math.round(world.canalWidth * 2.5))
          : 20;
    const waterSubdivisionsZ =
      quality.spec.tier === 'high' ? 32 : quality.spec.tier === 'medium' ? 20 : 8;

    const ceramicTargets: readonly CeramicUniforms[] = [
      northWall.uniforms,
      westWall.uniforms,
      poolFloor.uniforms,
      limestone.uniforms,
      bayPlate.uniforms,
      craftWall.uniforms,
      duskWall.uniforms,
    ];

    const uniformTargets: readonly PavilionUniformTarget[] = [...ceramicTargets, water.uniforms];

    const dispose = (): void => {
      northWall.material.dispose();
      westWall.material.dispose();
      poolFloor.material.dispose();
      limestone.material.dispose();
      bayPlate.material.dispose();
      craftWall.material.dispose();
      duskWall.material.dispose();
      water.material.dispose();
    };

    const syncAtmosphere = (
      time: number,
      scrollEnergy: number,
      duskFactor: number,
      sunElevationDeg: number,
      ceramicToStoneFactor: number,
    ): void => {
      for (const uniforms of uniformTargets) {
        uniforms.uTime.value = time;
        uniforms.uScrollEnergy.value = scrollEnergy;
        uniforms.uDuskFactor.value = duskFactor;
        writeSunDirection(uniforms.uSunDir.value, sunElevationDeg);
      }
      // Muro de Estancia III interpola suavemente hacia piedra caliza mate
      craftWall.uniforms.uCeramicToStoneFactor.value = ceramicToStoneFactor * 0.55;
    };

    return {
      northWall,
      westWall,
      poolFloor,
      limestone,
      bayPlate,
      craftWall,
      duskWall,
      water,
      waterSubdivisionsX,
      waterSubdivisionsZ,
      uniformTargets,
      syncAtmosphere,
      dispose,
    };
  }, [
    palette,
    quality.spec,
    world.basinDepth,
    world.canalWidth,
    world.craftEndX,
    world.craftStartX,
    world.craftTransitionEndX,
    world.craftTransitionStartX,
    world.duskEndWallX,
    world.duskStartX,
    world.tiledNorthWallWidth,
    world.wallHeight,
    world.waterLevel,
  ]);

  useFrame((state, delta) => {
    if (!quality.reducedMotion) {
      elapsedRef.current += Math.min(delta, 0.05);
    } else {
      elapsedRef.current = 0;
    }

    const t = elapsedRef.current;
    const scroll = getScrollFrameState();
    const atmosphere = resolveScrollStateFromProgress(
      layout,
      scroll.progress,
      palette.shader.sunElevationDeg,
    );

    const scrollEnergy = quality.reducedMotion ? 0 : scroll.scrollEnergy;
    resources.syncAtmosphere(
      t,
      scrollEnergy,
      atmosphere.duskFactor,
      atmosphere.sunElevationDeg,
      atmosphere.ceramicToStoneFactor,
    );

    physics.syncUniformTargets(resources.uniformTargets);

    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      onFirstFrame();
    }

    recordRenderStats(
      delta,
      state.gl.info.render.calls,
      state.gl.info.render.triangles,
      state.viewport.dpr,
      state.gl.info.memory.geometries,
      state.gl.info.memory.textures,
    );
  });

  useEffect(() => {
    return () => {
      resources.dispose();
    };
  }, [resources]);

  const isLowTier = quality.spec.tier === 'low';

  return (
    <>
      <color attach="background" args={[palette.tokens.stone]} />

      <CameraRig layout={layout} reducedMotion={quality.reducedMotion} />

      <SolarThresholdRoom
        world={world}
        northWallMaterial={resources.northWall.material}
        westWallMaterial={resources.westWall.material}
        poolFloorMaterial={resources.poolFloor.material}
        limestoneMaterial={resources.limestone.material}
        waterMaterial={resources.water.material}
        waterSubdivisionsX={resources.waterSubdivisionsX}
        waterSubdivisionsZ={resources.waterSubdivisionsZ}
        showPilaster={!isLowTier}
        physics={physics}
      />

      <BasinGalleryRoom
        layout={layout}
        palette={palette}
        locale={locale}
        limestoneMaterial={resources.limestone.material}
        plateMaterial={resources.bayPlate.material}
        showCelosiaBeams={!isLowTier}
      />

      <LimestoneCraftRoom
        world={world}
        craftWallMaterial={resources.craftWall.material}
        limestoneMaterial={resources.limestone.material}
        showBenchAndJamb={!isLowTier}
      />

      <DuskPatioRoom
        world={world}
        duskWallMaterial={resources.duskWall.material}
        limestoneMaterial={resources.limestone.material}
        showSillCap={!isLowTier}
      />
    </>
  );
}
