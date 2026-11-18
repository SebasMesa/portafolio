import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { PaletteDefinition } from '../../config/theme.config.ts';
import type { QualitySnapshot } from '../../config/quality.config.ts';
import { createSpotLatticeTexture } from '../../shaders/materialRegistry.ts';
import type { PavilionLayout } from '../galleryLayout.ts';

interface ColoredSunShaftsProps {
  readonly layout: PavilionLayout;
  readonly palette: PaletteDefinition;
  readonly quality: QualitySnapshot;
  readonly shaftMaterial: THREE.ShaderMaterial;
  readonly duskShaftMaterial: THREE.ShaderMaterial;
  readonly dustMaterial: THREE.ShaderMaterial;
}

function seededRand(seed: number): number {
  const s = Math.sin(seed * 91.3458 + 14.231) * 47453.5453;
  return s - Math.floor(s);
}

/**
 * Crea un prisma/plano abanico trapezoidal de haz volumetrico (vUv.y=0 en fuente, vUv.y=1 en suelo)
 * para haces aditivos suaves con atenuacion Fresnel.
 */
function createTaperedBeamGeometry(
  topWidth: number,
  bottomWidth: number,
  length: number,
): THREE.BufferGeometry {
  const geom = new THREE.PlaneGeometry(1, 1, 1, 1);
  const pos = geom.getAttribute('position');
  const uv = geom.getAttribute('uv');
  if (pos instanceof THREE.BufferAttribute && uv instanceof THREE.BufferAttribute) {
    for (let i = 0; i < pos.count; i += 1) {
      const x = pos.getX(i); // -0.5 o +0.5
      const y = pos.getY(i); // +0.5 (arriba/origen) o -0.5 (abajo/suelo)
      const isTop = y > 0;
      const w = isTop ? topWidth : bottomWidth;
      pos.setXY(i, x * w, y * length);
      uv.setY(i, isTop ? 0 : 1);
    }
    pos.needsUpdate = true;
    uv.needsUpdate = true;
  }
  geom.computeVertexNormals();
  return geom;
}

/**
 * Orquesta la unica SpotLight con mapa RGB procedural + sombras PCFSoftShadowMap,
 * los haces volumetricos de luz tenida (God rays) y la nube ligera de motas de polvo.
 */
export function ColoredSunShafts({
  layout,
  palette,
  quality,
  shaftMaterial,
  duskShaftMaterial,
  dustMaterial,
}: ColoredSunShaftsProps) {
  const { featuredBay, world } = layout;
  const campusX = featuredBay?.centerX ?? 7.1;
  const campusZ = featuredBay?.wallZ ?? -1.05;
  const duskCenterX = (world.duskStartX + world.duskEndWallX) * 0.5;

  const spotLatticeMap = useMemo(() => createSpotLatticeTexture(palette), [palette]);
  const spotTarget = useMemo(() => {
    const obj = new THREE.Object3D();
    obj.position.set(0.55, -0.15, 1.15);
    return obj;
  }, []);

  const { thresholdBeamGeo, campusBeamGeo, duskBeamGeo } = useMemo(
    () => ({
      thresholdBeamGeo: createTaperedBeamGeometry(2.65, 4.15, 5.2),
      campusBeamGeo: createTaperedBeamGeometry(2.85, 4.35, 5.1),
      duskBeamGeo: createTaperedBeamGeometry(3.2, 2.2, 3.6),
    }),
    [],
  );

  const dustGeometry = useMemo(() => {
    const count = quality.reducedMotion ? 0 : quality.spec.dustParticleCount;
    if (count <= 0) return null;

    const positions = new Float32Array(count * 3);
    const moteData = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      const r1 = seededRand(i * 3 + 1);
      const r2 = seededRand(i * 3 + 2);
      const r3 = seededRand(i * 3 + 3);
      const r4 = seededRand(i * 5 + 7);
      const r5 = seededRand(i * 7 + 11);

      let zone: number;
      let px: number;
      let py: number;
      let pz: number;

      if (i < count * 0.45) {
        // Motas dentro del haz de Estancia I (Umbral)
        zone = 0;
        px = -1.2 + r1 * 3.4;
        py = 0.22 + r2 * 3.1;
        pz = -1.4 + r3 * 3.0;
      } else if (i < count * 0.84) {
        // Motas dentro del tragaluz de Campus (Estancia II)
        zone = 1;
        px = campusX - 1.9 + r1 * 3.8;
        py = 0.35 + r2 * 3.8;
        pz = campusZ - 0.8 + r3 * 2.5;
      } else {
        // Motas ascendentes en el Patio del Ocaso (Estancia IV)
        zone = 2;
        px = duskCenterX - 1.6 + r1 * 3.2;
        py = 0.2 + r2 * 2.4;
        pz = -0.7 + r3 * 2.1;
      }

      positions[i * 3] = px;
      positions[i * 3 + 1] = py;
      positions[i * 3 + 2] = pz;

      moteData[i * 3] = r4;
      moteData[i * 3 + 1] = 0.72 + r5 * 0.78;
      moteData[i * 3 + 2] = zone;
    }

    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geom.setAttribute('aMoteData', new THREE.BufferAttribute(moteData, 3));
    return geom;
  }, [campusX, campusZ, duskCenterX, quality.reducedMotion, quality.spec.dustParticleCount]);

  useEffect(() => {
    return () => {
      spotLatticeMap.dispose();
      thresholdBeamGeo.dispose();
      campusBeamGeo.dispose();
      duskBeamGeo.dispose();
      dustGeometry?.dispose();
    };
  }, [campusBeamGeo, duskBeamGeo, dustGeometry, spotLatticeMap, thresholdBeamGeo]);

  const shadowSize = Math.max(quality.spec.shadowMapSize, 256);

  return (
    <group name="sun-shafts-and-optics">
      {/* Target estable de la SpotLight proyectada */}
      <primitive object={spotTarget} />

      {/* Unica luz proyectada con mapa RGB de la celosia y sombras suaves PCFSoftShadowMap */}
      <spotLight
        position={[-0.75, 4.75, -5.2]}
        target={spotTarget}
        color={palette.shader.sunColor}
        map={spotLatticeMap}
        intensity={quality.spec.enableShadows ? 165 : 120}
        distance={28}
        angle={0.8}
        penumbra={0.44}
        decay={0.72}
        castShadow={quality.spec.enableShadows}
        shadow-mapSize-width={shadowSize}
        shadow-mapSize-height={shadowSize}
        shadow-camera-near={1.2}
        shadow-camera-far={22}
        shadow-bias={-0.00035}
        shadow-normalBias={0.024}
        shadow-radius={3.0}
      />

      {/* Haces volumetricos (God rays) en Estancia I — Umbral de Luz Filtrada */}
      <group position={[0.45, 1.95, -0.25]} rotation={[0.48, 0.26, -0.24]}>
        <mesh geometry={thresholdBeamGeo} material={shaftMaterial} />
        <mesh
          geometry={thresholdBeamGeo}
          material={shaftMaterial}
          rotation={[0, Math.PI * 0.42, 0]}
        />
      </group>

      {/* Columna de luz filtrada desde el tragaluz superior sobre el monolito Campus */}
      <group position={[campusX - 0.15, 2.38, campusZ + 0.35]} rotation={[0.14, 0.08, -0.06]}>
        <mesh geometry={campusBeamGeo} material={shaftMaterial} />
        <mesh
          geometry={campusBeamGeo}
          material={shaftMaterial}
          rotation={[0, Math.PI * 0.48, 0]}
        />
      </group>

      {/* Haces ascendentes de las luminarias sumergidas en Patio del Ocaso (Estancia IV) */}
      <group position={[duskCenterX - 0.15, 1.72, 0.22]} rotation={[0.04, 0.18, 0]}>
        <mesh geometry={duskBeamGeo} material={duskShaftMaterial} />
        <mesh
          geometry={duskBeamGeo}
          material={duskShaftMaterial}
          rotation={[0, Math.PI * 0.46, 0]}
        />
      </group>

      {/* Motas de polvo atmosferico iluminadas al cruzar los haces (0 en low / reduced-motion) */}
      {dustGeometry ? (
        <points geometry={dustGeometry} material={dustMaterial} frustumCulled={false} />
      ) : null}
    </group>
  );
}
