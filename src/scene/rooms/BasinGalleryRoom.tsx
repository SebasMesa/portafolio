import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { PaletteDefinition } from '../../config/theme.config.ts';
import type { Locale } from '../../i18n/types.ts';
import type { PavilionLayout } from '../galleryLayout.ts';
import { createMergedBoxesGeometry, type BoxPartSpec } from '../architecturalGeometry.ts';
import { TranslucentTileScreen } from '../components/TranslucentTileScreen.tsx';
import { BayArtworkPlates } from './BayArtworkPlates.tsx';

interface BasinGalleryRoomProps {
  readonly layout: PavilionLayout;
  readonly palette: PaletteDefinition;
  readonly locale: Locale;
  readonly basaltMaterial: THREE.Material;
  readonly bronzeMaterial: THREE.Material;
  readonly blockMaterial: THREE.ShaderMaterial;
  readonly castShadows: boolean;
  readonly hdrOutput: boolean;
}

const MODULAR_STELE_WIDTH = 2.55;
const MODULAR_STELE_HEIGHT = 2.05;

/**
 * Estancia II — Sala del Espejo y los Monolitos:
 * Camara de doble altura sobre espejo de agua oscura con tragaluz cenital de bloques vitreos 3D,
 * monolito suspendido para obra mayor (Campus) y estelas modulares alineadas (Bonco + N).
 */
export function BasinGalleryRoom({
  layout,
  palette,
  locale,
  basaltMaterial,
  bronzeMaterial,
  blockMaterial,
  castShadows,
  hdrOutput,
}: BasinGalleryRoomProps) {
  const { featuredBay, modularBays, world } = layout;

  const modularStelesRef = useRef<THREE.InstancedMesh | null>(null);
  const modularBezelsRef = useRef<THREE.InstancedMesh | null>(null);
  const ceilingBeamsRef = useRef<THREE.InstancedMesh | null>(null);

  // Muro norte continuo en penumbra detras de la sala del espejo + marco del tragaluz cenital
  const galleryShellGeometry = useMemo(() => {
    const wallStartX = 4.6;
    const wallSpan = Math.max(world.craftStartX - wallStartX, 2);
    const wallCenterX = (wallStartX + world.craftStartX) * 0.5;
    const campusX = featuredBay?.centerX ?? 7.1;

    const parts: BoxPartSpec[] = [
      // Muro posterior monumental de basalto en sombra
      {
        size: [wallSpan, world.wallHeight, 0.44],
        offset: [wallCenterX, world.wallCenterY, world.northWallZ - 0.34],
      },
      // Losa de techo izquierda antes del tragaluz de Campus
      {
        size: [Math.max(campusX - 1.9 - wallStartX, 0.5), 0.34, 5.1],
        offset: [(wallStartX + (campusX - 1.9)) * 0.5, world.ceilingY, 0.35],
      },
      // Losa de techo derecha despues del tragaluz hasta Estancia III
      {
        size: [Math.max(world.craftStartX - (campusX + 1.9), 1.0), 0.34, 5.1],
        offset: [((campusX + 1.9) + world.craftStartX) * 0.5, world.ceilingY, 0.35],
      },
    ];

    return createMergedBoxesGeometry(parts);
  }, [featuredBay?.centerX, world.ceilingY, world.craftStartX, world.northWallZ, world.wallCenterY, world.wallHeight]);

  // Monolito escultorico suspendido para Campus (featured: true)
  const featuredMonolithGeometry = useMemo(() => {
    if (!featuredBay) return null;
    const w = featuredBay.width;
    const h = featuredBay.height;
    return createMergedBoxesGeometry([
      // Cuerpo monolitico principal elevado sobre el espejo de agua (brecha de luz inferior)
      {
        size: [w + 0.38, h + 0.46, 0.36],
        offset: [0, h * 0.5 + 0.34, 0],
      },
      // Contrafuerte vertical derecho de sombra profunda
      {
        size: [0.36, h + 0.9, 0.54],
        offset: [w * 0.5 + 0.24, h * 0.5 + 0.28, 0.08],
      },
      // Zocalo inferior sumergido escalonado en el agua obsidiana
      {
        size: [featuredBay.plinthWidth, 0.32, featuredBay.plinthDepth],
        offset: [0, -0.18, 0.36],
      },
      // Cuello central retractil (efecto de monolito flotando sobre el espejo)
      {
        size: [w * 0.58, 0.28, 0.24],
        offset: [0, 0.05, 0],
      },
    ]);
  }, [featuredBay]);

  const featuredBezelGeometry = useMemo(() => {
    if (!featuredBay) return null;
    const w = featuredBay.width - 0.12;
    const h = featuredBay.height - 0.1;
    const thick = 0.055;
    return createMergedBoxesGeometry([
      { size: [w, thick, 0.08], offset: [0, h + 0.38, 0.21] },
      { size: [w, thick, 0.08], offset: [0, 0.3, 0.21] },
      { size: [thick, h + 0.08, 0.08], offset: [-w * 0.5, h * 0.5 + 0.34, 0.21] },
      { size: [thick, h + 0.08, 0.08], offset: [w * 0.5, h * 0.5 + 0.34, 0.21] },
    ]);
  }, [featuredBay]);

  // Estela modular instanciada O(1) para Bonco y cualquier proyecto 3..N
  const modularSteleGeometry = useMemo(() => {
    const w = MODULAR_STELE_WIDTH;
    const h = MODULAR_STELE_HEIGHT;
    return createMergedBoxesGeometry([
      // Cuerpo de estela basaltica flotante
      {
        size: [w + 0.28, h + 0.34, 0.3],
        offset: [0, h * 0.5 + 0.32, 0],
      },
      // Cuello retractil sobre el espejo de agua
      {
        size: [w * 0.54, 0.26, 0.2],
        offset: [0, 0.05, 0],
      },
      // Peldaño sumergido
      {
        size: [w + 0.44, 0.26, 0.85],
        offset: [0, -0.18, 0.26],
      },
    ]);
  }, []);

  const modularBezelGeometry = useMemo(() => {
    const w = MODULAR_STELE_WIDTH - 0.08;
    const h = MODULAR_STELE_HEIGHT - 0.08;
    const t = 0.045;
    return createMergedBoxesGeometry([
      { size: [w, t, 0.06], offset: [0, h + 0.34, 0.17] },
      { size: [w, t, 0.06], offset: [0, 0.3, 0.17] },
      { size: [t, h + 0.05, 0.06], offset: [-w * 0.5, h * 0.5 + 0.32, 0.17] },
      { size: [t, h + 0.05, 0.06], offset: [w * 0.5, h * 0.5 + 0.32, 0.17] },
    ]);
  }, []);

  const ceilingBeamGeometry = useMemo(
    () => new THREE.BoxGeometry(0.22, 0.26, world.basinDepth * 0.72),
    [world.basinDepth],
  );

  const beamCount = useMemo(
    () => Math.max(4, Math.floor((world.craftStartX - 5.0) / 1.9)),
    [world.craftStartX],
  );

  useLayoutEffect(() => {
    const steleMesh = modularStelesRef.current;
    const bezelMesh = modularBezelsRef.current;
    if (!steleMesh || !bezelMesh) return;

    const matrix = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    modularBays.forEach((bay, idx) => {
      pos.set(bay.centerX, 0, bay.wallZ);
      scale.set(bay.width / MODULAR_STELE_WIDTH, bay.height / MODULAR_STELE_HEIGHT, 1);
      matrix.compose(pos, quat, scale);
      steleMesh.setMatrixAt(idx, matrix);
      bezelMesh.setMatrixAt(idx, matrix);
    });

    steleMesh.instanceMatrix.needsUpdate = true;
    bezelMesh.instanceMatrix.needsUpdate = true;
  }, [modularBays]);

  useLayoutEffect(() => {
    const beamMesh = ceilingBeamsRef.current;
    if (!beamMesh || beamCount <= 0) return;

    const matrix = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);
    const startX = 5.0;
    const span = Math.max(world.craftStartX - 0.5 - startX, 2);

    for (let i = 0; i < beamCount; i += 1) {
      const ratio = beamCount > 1 ? i / (beamCount - 1) : 0.5;
      pos.set(startX + span * ratio, world.ceilingY - 0.22, world.northWallZ + 2.35);
      matrix.compose(pos, quat, scale);
      beamMesh.setMatrixAt(i, matrix);
    }
    beamMesh.instanceMatrix.needsUpdate = true;
  }, [beamCount, world.ceilingY, world.craftStartX, world.northWallZ]);

  useEffect(() => {
    return () => {
      galleryShellGeometry.dispose();
      featuredMonolithGeometry?.dispose();
      featuredBezelGeometry?.dispose();
      modularSteleGeometry.dispose();
      modularBezelGeometry.dispose();
      ceilingBeamGeometry.dispose();
    };
  }, [
    ceilingBeamGeometry,
    featuredBezelGeometry,
    featuredMonolithGeometry,
    galleryShellGeometry,
    modularBezelGeometry,
    modularSteleGeometry,
  ]);

  const campusCenterX = featuredBay?.centerX ?? 7.1;
  const campusWallZ = featuredBay?.wallZ ?? -1.05;

  return (
    <group name="estancia-2-sala-espejo-monolitos">
      {/* Cascaron basaltico en penumbra y techumbre */}
      <mesh
        geometry={galleryShellGeometry}
        material={basaltMaterial}
        castShadow={castShadows}
        receiveShadow
      />

      {/* Tragaluz cenital de bloques vitreos 3D suspendido sobre Campus */}
      <TranslucentTileScreen
        name="campus-overhead-skylight"
        position={[campusCenterX, world.ceilingY - 0.04, campusWallZ + 0.45]}
        rotation={[-Math.PI / 2, 0, 0]}
        columns={5}
        rows={3}
        blockWidth={0.62}
        blockHeight={0.48}
        blockDepth={0.14}
        mullionThickness={0.045}
        frameDepth={0.32}
        frameBorder={0.14}
        castFrameShadow={castShadows}
        frameMaterial={bronzeMaterial}
        blockMaterial={blockMaterial}
      />

      {/* Monolito escultorico principal (Campus / featured: true) */}
      {featuredBay && featuredMonolithGeometry && featuredBezelGeometry ? (
        <group name={`monolith-${featuredBay.slug}`}>
          <mesh
            position={[featuredBay.centerX, 0, featuredBay.wallZ]}
            geometry={featuredMonolithGeometry}
            material={basaltMaterial}
            castShadow={castShadows}
            receiveShadow
          />
          <mesh
            position={[featuredBay.centerX, 0, featuredBay.wallZ]}
            geometry={featuredBezelGeometry}
            material={bronzeMaterial}
          />
          {/* Rendija vertical de vidrio colado junto al contrafuerte del monolito */}
          <TranslucentTileScreen
            name="campus-vertical-light-slit"
            position={[featuredBay.centerX + featuredBay.width * 0.5 + 0.56, 1.72, featuredBay.wallZ + 0.08]}
            columns={1}
            rows={6}
            blockWidth={0.28}
            blockHeight={0.42}
            blockDepth={0.12}
            mullionThickness={0.038}
            frameDepth={0.24}
            frameBorder={0.08}
            castFrameShadow={false}
            frameMaterial={bronzeMaterial}
            blockMaterial={blockMaterial}
          />
        </group>
      ) : null}

      {/* Estelas modulares instanciadas (Bonco S.A.S + futuros proyectos 3..N) */}
      {modularBays.length > 0 ? (
        <>
          <instancedMesh
            ref={modularStelesRef}
            args={[modularSteleGeometry, basaltMaterial, modularBays.length]}
            castShadow={castShadows}
            receiveShadow
          />
          <instancedMesh
            ref={modularBezelsRef}
            args={[modularBezelGeometry, bronzeMaterial, modularBays.length]}
          />
        </>
      ) : null}

      {/* Vigas estructurales superiores del santuario */}
      {beamCount > 0 ? (
        <instancedMesh
          ref={ceilingBeamsRef}
          args={[ceilingBeamGeometry, basaltMaterial, beamCount]}
          castShadow={castShadows}
          receiveShadow
        />
      ) : null}

      {/* Capturas y placas integradas dentro de cada estela */}
      <BayArtworkPlates
        layout={layout}
        palette={palette}
        locale={locale}
        hdrOutput={hdrOutput}
      />
    </group>
  );
}
