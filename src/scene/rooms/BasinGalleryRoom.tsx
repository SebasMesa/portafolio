import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { PaletteDefinition } from '../../config/theme.config.ts';
import type { Locale } from '../../i18n/types.ts';
import type { PavilionLayout } from '../galleryLayout.ts';
import { createMergedBoxesGeometry } from '../architecturalGeometry.ts';
import { BayArtworkPlates } from './BayArtworkPlates.tsx';

interface BasinGalleryRoomProps {
  readonly layout: PavilionLayout;
  readonly palette: PaletteDefinition;
  readonly locale: Locale;
  readonly limestoneMaterial: THREE.ShaderMaterial;
  readonly plateMaterial: THREE.ShaderMaterial;
  readonly showCelosiaBeams: boolean;
}

const MODULAR_PORTAL_WIDTH = 2.55;
const MODULAR_PORTAL_HEIGHT = 2.05;

/**
 * Estancia II (Galeria del Estanque):
 * Pabellon Principal Monumental para obra destacada (Campus) + filas instanciadas O(1)
 * para cualquier cantidad de vanos modulares contiguos (Bonco S.A.S y futuros proyectos).
 */
export function BasinGalleryRoom({
  layout,
  palette,
  locale,
  limestoneMaterial,
  plateMaterial,
  showCelosiaBeams,
}: BasinGalleryRoomProps) {
  const { featuredBay, modularBays, world } = layout;

  const modularFramesRef = useRef<THREE.InstancedMesh | null>(null);
  const modularPlatesRef = useRef<THREE.InstancedMesh | null>(null);
  const celosiaRef = useRef<THREE.InstancedMesh | null>(null);

  const featuredGeometry = useMemo(() => {
    if (!featuredBay) return null;
    const halfW = featuredBay.width * 0.5;
    const jambThick = 0.24;
    const portalHeight = featuredBay.height;
    return createMergedBoxesGeometry([
      // Jamba izquierda monumental
      {
        size: [jambThick, portalHeight + 0.45, 0.34],
        offset: [-halfW - jambThick * 0.5, portalHeight * 0.5 + 0.05, 0.14],
      },
      // Jamba derecha monumental
      {
        size: [jambThick, portalHeight + 0.45, 0.34],
        offset: [halfW + jambThick * 0.5, portalHeight * 0.5 + 0.05, 0.14],
      },
      // Dintel superior profundo (luz cenital sobre el vano)
      {
        size: [featuredBay.width + jambThick * 2 + 0.32, 0.32, 0.58],
        offset: [0, portalHeight + 0.34, 0.24],
      },
      // Zocalo en voladizo sobre el estanque
      {
        size: [featuredBay.plinthWidth, 0.38, featuredBay.plinthDepth],
        offset: [0, -0.14, featuredBay.plinthDepth * 0.5 - 0.02],
      },
    ]);
  }, [featuredBay]);

  const modularPortalGeometry = useMemo(() => {
    const halfW = MODULAR_PORTAL_WIDTH * 0.5;
    const jambThick = 0.16;
    return createMergedBoxesGeometry([
      // Jamba izquierda modular
      {
        size: [jambThick, MODULAR_PORTAL_HEIGHT + 0.24, 0.26],
        offset: [-halfW - jambThick * 0.5, MODULAR_PORTAL_HEIGHT * 0.5 + 0.14, 0.12],
      },
      // Jamba derecha modular
      {
        size: [jambThick, MODULAR_PORTAL_HEIGHT + 0.24, 0.26],
        offset: [halfW + jambThick * 0.5, MODULAR_PORTAL_HEIGHT * 0.5 + 0.14, 0.12],
      },
      // Dintel modular
      {
        size: [MODULAR_PORTAL_WIDTH + jambThick * 2, 0.22, 0.38],
        offset: [0, MODULAR_PORTAL_HEIGHT + 0.28, 0.16],
      },
      // Peldaño sobre agua
      {
        size: [MODULAR_PORTAL_WIDTH + 0.24, 0.26, 0.62],
        offset: [0, -0.16, 0.3],
      },
    ]);
  }, []);

  const modularPlateGeometry = useMemo(
    () => new THREE.PlaneGeometry(MODULAR_PORTAL_WIDTH - 0.22, MODULAR_PORTAL_HEIGHT - 0.18),
    [],
  );

  const celosiaBeamGeometry = useMemo(
    () => new THREE.BoxGeometry(0.16, 0.18, world.basinDepth * 0.72),
    [world.basinDepth],
  );

  const celosiaCount = useMemo(() => {
    if (!showCelosiaBeams) return 0;
    return Math.max(4, Math.floor((world.craftStartX - 1.5) / 1.9));
  }, [showCelosiaBeams, world.craftStartX]);

  useLayoutEffect(() => {
    const frameMesh = modularFramesRef.current;
    const plateMesh = modularPlatesRef.current;
    if (!frameMesh || !plateMesh) return;

    const matrix = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);

    modularBays.forEach((bay, idx) => {
      pos.set(bay.centerX, 0, bay.wallZ);
      scale.set(bay.width / MODULAR_PORTAL_WIDTH, bay.height / MODULAR_PORTAL_HEIGHT, 1);
      matrix.compose(pos, quat, scale);
      frameMesh.setMatrixAt(idx, matrix);

      pos.set(bay.centerX, bay.height * 0.5 + 0.18, bay.panelZ);
      matrix.compose(pos, quat, scale);
      plateMesh.setMatrixAt(idx, matrix);
    });

    frameMesh.instanceMatrix.needsUpdate = true;
    plateMesh.instanceMatrix.needsUpdate = true;
  }, [modularBays]);

  useLayoutEffect(() => {
    const celosiaMesh = celosiaRef.current;
    if (!celosiaMesh || celosiaCount <= 0) return;

    const matrix = new THREE.Matrix4();
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scale = new THREE.Vector3(1, 1, 1);
    const startX = 1.2;
    const span = Math.max(world.craftStartX - 2.2 - startX, 2);

    for (let i = 0; i < celosiaCount; i += 1) {
      const ratio = celosiaCount > 1 ? i / (celosiaCount - 1) : 0.5;
      pos.set(startX + span * ratio, 3.55, world.northWallZ + 1.85);
      matrix.compose(pos, quat, scale);
      celosiaMesh.setMatrixAt(i, matrix);
    }
    celosiaMesh.instanceMatrix.needsUpdate = true;
  }, [celosiaCount, world.craftStartX, world.northWallZ]);

  useEffect(() => {
    return () => {
      featuredGeometry?.dispose();
      modularPortalGeometry.dispose();
      modularPlateGeometry.dispose();
      celosiaBeamGeometry.dispose();
    };
  }, [featuredGeometry, modularPortalGeometry, modularPlateGeometry, celosiaBeamGeometry]);

  return (
    <group name="estancia-2-galeria-estanque">
      {/* Pabellon Principal Monumental (Campus / featured: true) */}
      {featuredBay && featuredGeometry ? (
        <group name={`pavilion-${featuredBay.slug}`}>
          <mesh
            position={[featuredBay.centerX, 0, featuredBay.wallZ]}
            geometry={featuredGeometry}
            material={limestoneMaterial}
          />
          {/* Lienzo arquitectonico de respaldo */}
          <mesh
            position={[
              featuredBay.centerX,
              featuredBay.height * 0.5 + 0.14,
              featuredBay.panelZ,
            ]}
            material={plateMaterial}
          >
            <planeGeometry args={[featuredBay.width - 0.28, featuredBay.height - 0.22]} />
          </mesh>
        </group>
      ) : null}

      {/* Vanos modulares contiguos instanciados (Bonco + cualquier proyecto futuro 3..N) */}
      {modularBays.length > 0 ? (
        <>
          <instancedMesh
            ref={modularFramesRef}
            args={[modularPortalGeometry, limestoneMaterial, modularBays.length]}
          />
          <instancedMesh
            ref={modularPlatesRef}
            args={[modularPlateGeometry, plateMaterial, modularBays.length]}
          />
        </>
      ) : null}

      {/* Placas y capturas reales de obra dentro de cada vano */}
      <BayArtworkPlates layout={layout} palette={palette} locale={locale} />

      {/* Vigas de celosia superior sobre el canal (omitidas en low) */}
      {celosiaCount > 0 ? (
        <instancedMesh
          ref={celosiaRef}
          args={[celosiaBeamGeometry, limestoneMaterial, celosiaCount]}
        />
      ) : null}
    </group>
  );
}
