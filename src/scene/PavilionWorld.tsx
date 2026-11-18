import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { getActivePalette } from '../config/theme.config.ts';
import {
  inspectWebGLRenderer,
  recordRenderStats,
  type QualitySnapshot,
} from '../config/quality.config.ts';
import type { Locale } from '../i18n/types.ts';
import {
  createDustMotesMaterial,
  createStoneMaterialSet,
  createSunShaftMaterial,
  createTranslucentBlockMaterial,
  createWaterMaterial,
  writeSunDirection,
  type RippleSyncTarget,
} from '../shaders/materialRegistry.ts';
import { useCursorPhysicsBridge } from './CursorPhysicsBridge.tsx';
import {
  resolveScrollStateFromProgress,
  type PavilionLayout,
} from './galleryLayout.ts';
import { getScrollFrameState } from '../scroll/scrollStore.ts';
import { CameraRig } from './CameraRig.tsx';
import { ColoredSunShafts } from './components/ColoredSunShafts.tsx';
import { DarkMirrorWater } from './components/DarkMirrorWater.tsx';
import { CinematicPostProcessing } from './components/CinematicPostProcessing.tsx';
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
 * Santuario Monolitico de 4 Estancias Continuas (v2.0):
 * Penumbra volcanica al 90 %, bloques vitreos 3D retroiluminados, SpotLight RGB con sombras suaves,
 * haces volumetricos, motas de polvo, espejo de agua oscura y pase unico HDR (HalfFloatType).
 */
export function PavilionWorld({ layout, quality, locale, onFirstFrame }: PavilionWorldProps) {
  const palette = getActivePalette();
  const { gl, viewport } = useThree();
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
  const campusCenterX = layout.featuredBay?.centerX ?? 7.1;

  const resources = useMemo(() => {
    const stone = createStoneMaterialSet(palette, {
      waterLevel: world.waterLevel,
      duskZoneX: world.duskStartX,
      campusCenterX,
    });

    const solarBlocks = createTranslucentBlockMaterial(palette, quality.spec, {
      blockHalfSize: [0.3, 0.24, 0.07],
      upwardGlow: 0,
    });

    const duskBlocks = createTranslucentBlockMaterial(palette, quality.spec, {
      blockHalfSize: [0.28, 0.22, 0.07],
      upwardGlow: 1.0,
    });

    const water = createWaterMaterial(palette, quality.spec, {
      duskZoneX: world.duskStartX,
      thresholdEndX: world.thresholdEndX,
      campusCenterX,
    });

    const sunShaft = createSunShaftMaterial(palette, quality.spec, {
      columns: 5,
      intensity: 0.54,
      duskOnly: false,
    });

    const duskShaft = createSunShaftMaterial(palette, quality.spec, {
      columns: 4,
      intensity: 0.34,
      duskOnly: true,
    });

    const dustMotes = createDustMotesMaterial(
      palette,
      Math.min(viewport.dpr, quality.spec.dpr[1]),
      quality.reducedMotion,
    );

    const waterSubdivisionsX =
      quality.spec.tier === 'high'
        ? Math.min(110, Math.round(world.canalWidth * 3.8))
        : quality.spec.tier === 'medium'
          ? Math.min(68, Math.round(world.canalWidth * 2.2))
          : 20;
    const waterSubdivisionsZ =
      quality.spec.tier === 'high' ? 28 : quality.spec.tier === 'medium' ? 18 : 8;

    const rippleTargets: readonly RippleSyncTarget[] = [
      solarBlocks.uniforms,
      duskBlocks.uniforms,
      water.uniforms,
    ];

    const dispose = (): void => {
      stone.dispose();
      solarBlocks.material.dispose();
      duskBlocks.material.dispose();
      water.material.dispose();
      sunShaft.material.dispose();
      duskShaft.material.dispose();
      dustMotes.material.dispose();
    };

    const syncAtmosphere = (
      time: number,
      scrollEnergy: number,
      duskFactor: number,
      sunElevationDeg: number,
    ): void => {
      const hdrFlag = quality.spec.enablePostProcessing ? 1 : 0;

      stone.sharedUniforms.uTime.value = time;
      stone.sharedUniforms.uDuskFactor.value = duskFactor;

      solarBlocks.uniforms.uTime.value = time;
      solarBlocks.uniforms.uDuskFactor.value = duskFactor;
      solarBlocks.uniforms.uHdrOutput.value = hdrFlag;
      writeSunDirection(solarBlocks.uniforms.uSunDir.value, sunElevationDeg);

      duskBlocks.uniforms.uTime.value = time;
      duskBlocks.uniforms.uDuskFactor.value = duskFactor;
      duskBlocks.uniforms.uHdrOutput.value = hdrFlag;
      writeSunDirection(duskBlocks.uniforms.uSunDir.value, sunElevationDeg);

      water.uniforms.uTime.value = time;
      water.uniforms.uScrollEnergy.value = scrollEnergy;
      water.uniforms.uDuskFactor.value = duskFactor;
      water.uniforms.uHdrOutput.value = hdrFlag;
      writeSunDirection(water.uniforms.uSunDir.value, sunElevationDeg);

      sunShaft.uniforms.uTime.value = time;
      sunShaft.uniforms.uDuskFactor.value = duskFactor;
      sunShaft.uniforms.uHdrOutput.value = hdrFlag;

      duskShaft.uniforms.uTime.value = time;
      duskShaft.uniforms.uDuskFactor.value = duskFactor;
      duskShaft.uniforms.uHdrOutput.value = hdrFlag;

      dustMotes.uniforms.uTime.value = time;
      dustMotes.uniforms.uDuskFactor.value = duskFactor;
      dustMotes.uniforms.uReducedMotion.value = quality.reducedMotion ? 1 : 0;
    };

    return {
      stone,
      solarBlocks,
      duskBlocks,
      water,
      sunShaft,
      duskShaft,
      dustMotes,
      waterSubdivisionsX,
      waterSubdivisionsZ,
      rippleTargets,
      syncAtmosphere,
      dispose,
    };
  }, [
    campusCenterX,
    palette,
    quality.reducedMotion,
    quality.spec,
    viewport.dpr,
    world.canalWidth,
    world.duskStartX,
    world.thresholdEndX,
    world.waterLevel,
  ]);

  const fireFirstFrameOnce = useCallback((): void => {
    if (!firstFrameFiredRef.current) {
      firstFrameFiredRef.current = true;
      onFirstFrame();
    }
  }, [onFirstFrame]);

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
    );

    physics.syncUniformTargets(resources.rippleTargets);

    if (!quality.spec.enablePostProcessing) {
      fireFirstFrameOnce();
      recordRenderStats(
        delta,
        state.gl.info.render.calls,
        state.gl.info.render.triangles,
        state.viewport.dpr,
        state.gl.info.memory.geometries,
        state.gl.info.memory.textures,
      );
    }
  });

  useEffect(() => {
    return () => {
      resources.dispose();
    };
  }, [resources]);

  const castShadows = quality.spec.enableShadows;
  const hdrOutput = quality.spec.enablePostProcessing;

  return (
    <>
      <color attach="background" args={[palette.tokens.basaltDeep]} />
      <fogExp2 attach="fog" args={[palette.tokens.basaltDeep, 0.018]} />

      {/* Penumbra atmosferica sutil (90 % del santuario en sombra profunda) */}
      <hemisphereLight
        args={[palette.shader.glazeBody, palette.tokens.basaltDeep, 0.36]}
      />

      <CameraRig layout={layout} reducedMotion={quality.reducedMotion} />

      <ColoredSunShafts
        layout={layout}
        palette={palette}
        quality={quality}
        shaftMaterial={resources.sunShaft.material}
        duskShaftMaterial={resources.duskShaft.material}
        dustMaterial={resources.dustMotes.material}
      />

      <DarkMirrorWater
        world={world}
        waterMaterial={resources.water.material}
        basaltMaterial={resources.stone.basalt}
        subdivisionsX={resources.waterSubdivisionsX}
        subdivisionsZ={resources.waterSubdivisionsZ}
        physics={physics}
      />

      <SolarThresholdRoom
        world={world}
        basaltMaterial={resources.stone.basalt}
        bronzeMaterial={resources.stone.bronze}
        blockMaterial={resources.solarBlocks.material}
        castShadows={castShadows}
      />

      <BasinGalleryRoom
        layout={layout}
        palette={palette}
        locale={locale}
        basaltMaterial={resources.stone.basalt}
        bronzeMaterial={resources.stone.bronze}
        blockMaterial={resources.solarBlocks.material}
        castShadows={castShadows}
        hdrOutput={hdrOutput}
      />

      <LimestoneCraftRoom
        world={world}
        palette={palette}
        travertineMaterial={resources.stone.travertine}
        basaltMaterial={resources.stone.basalt}
        bronzeMaterial={resources.stone.bronze}
        blockMaterial={resources.solarBlocks.material}
        castShadows={castShadows}
      />

      <DuskPatioRoom
        layout={layout}
        palette={palette}
        basaltMaterial={resources.stone.basalt}
        bronzeMaterial={resources.stone.bronze}
        duskBlockMaterial={resources.duskBlocks.material}
        castShadows={castShadows}
      />

      <CinematicPostProcessing
        quality={quality}
        palette={palette}
        onFirstFrame={fireFirstFrameOnce}
      />
    </>
  );
}
