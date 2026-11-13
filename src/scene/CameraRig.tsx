import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import type { PavilionLayout } from './galleryLayout.ts';
import { getScrollFrameState } from '../scroll/scrollStore.ts';

interface CameraRigProps {
  readonly layout: PavilionLayout;
  readonly reducedMotion: boolean;
}

function progressToUniformSplineU(
  progress: number,
  knotProgresses: readonly number[],
): number {
  const count = knotProgresses.length;
  if (count <= 1) return 0;

  const clamped = progress <= 0 ? 0 : progress >= 1 ? 1 : progress;
  for (let i = 0; i < count - 1; i += 1) {
    const p0 = knotProgresses[i] ?? 0;
    const p1 = knotProgresses[i + 1] ?? 1;
    if (clamped <= p1 || i === count - 2) {
      const span = Math.max(p1 - p0, 0.0001);
      const localT = THREE.MathUtils.clamp((clamped - p0) / span, 0, 1);
      return (i + localT) / (count - 1);
    }
  }
  return 1;
}

/**
 * Controlador continuo de camara basado en CatmullRomCurve3 sincronizada con Lenis + ScrollTrigger.
 * En prefers-reduced-motion aplica cortes estaticos centrados por estancia/vano (0 ms).
 */
export function CameraRig({ layout, reducedMotion }: CameraRigProps) {
  const { camera } = useThree();

  const splineData = useMemo(() => {
    const posPoints = layout.waypoints.map(
      (wp) => new THREE.Vector3(wp.position[0], wp.position[1], wp.position[2]),
    );
    const lookPoints = layout.waypoints.map(
      (wp) => new THREE.Vector3(wp.lookAt[0], wp.lookAt[1], wp.lookAt[2]),
    );
    const knotProgresses = layout.waypoints.map((wp) => wp.progress);

    return {
      posCurve: new THREE.CatmullRomCurve3(posPoints, false, 'centripetal', 0.5),
      lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, 'centripetal', 0.5),
      knotProgresses,
    };
  }, [layout]);

  const desiredPosRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const desiredLookRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const dollyPosVecRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const dollyLookVecRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const currentLookRef = useRef<THREE.Vector3>(
    new THREE.Vector3(...layout.rooms.I.staticPose.lookAt),
  );
  const initializedRef = useRef<boolean>(false);

  useEffect(() => {
    const scroll = getScrollFrameState();
    const initialDollyBay =
      scroll.dollyTargetSlug !== null && scroll.dollyBlend > 0.01
        ? layout.bays.find((bay) => bay.slug === scroll.dollyTargetSlug)
        : undefined;
    const firstPose = initialDollyBay?.dollyPose ?? layout.rooms.I.staticPose;
    camera.position.set(firstPose.position[0], firstPose.position[1], firstPose.position[2]);
    currentLookRef.current.set(firstPose.lookAt[0], firstPose.lookAt[1], firstPose.lookAt[2]);
    camera.lookAt(currentLookRef.current);
    initializedRef.current = true;
  }, [camera, layout]);

  useFrame((state, delta) => {
    const scroll = getScrollFrameState();
    const dollyBay =
      scroll.dollyTargetSlug !== null && scroll.dollyBlend > 0
        ? layout.bays.find((bay) => bay.slug === scroll.dollyTargetSlug)
        : undefined;

    if (reducedMotion) {
      const bayPose =
        scroll.activeRoomId === 'II' && scroll.activeBaySlug !== null
          ? layout.bays.find((bay) => bay.slug === scroll.activeBaySlug)?.pose
          : undefined;
      const staticPose =
        dollyBay && scroll.dollyBlend > 0.5
          ? dollyBay.dollyPose
          : (bayPose ?? layout.rooms[scroll.activeRoomId].staticPose);

      camera.position.set(
        staticPose.position[0],
        staticPose.position[1],
        staticPose.position[2],
      );
      currentLookRef.current.set(
        staticPose.lookAt[0],
        staticPose.lookAt[1],
        staticPose.lookAt[2],
      );
      camera.lookAt(currentLookRef.current);
      return;
    }

    const u = progressToUniformSplineU(scroll.progress, splineData.knotProgresses);
    splineData.posCurve.getPoint(u, desiredPosRef.current);
    splineData.lookCurve.getPoint(u, desiredLookRef.current);

    // Paralaje arquitectonico sutil sobre punto de vista sin alterar encuadre de obra
    const dollyBlend = THREE.MathUtils.clamp(scroll.dollyBlend, 0, 1);
    const swayScale = (1.0 - scroll.scrollEnergy * 0.65) * (1.0 - dollyBlend);
    desiredPosRef.current.x += state.pointer.x * 0.065 * swayScale;
    desiredPosRef.current.y += state.pointer.y * 0.045 * swayScale;

    if (dollyBay && dollyBlend > 0) {
      dollyPosVecRef.current.set(
        dollyBay.dollyPose.position[0],
        dollyBay.dollyPose.position[1],
        dollyBay.dollyPose.position[2],
      );
      dollyLookVecRef.current.set(
        dollyBay.dollyPose.lookAt[0],
        dollyBay.dollyPose.lookAt[1],
        dollyBay.dollyPose.lookAt[2],
      );
      desiredPosRef.current.lerp(dollyPosVecRef.current, dollyBlend);
      desiredLookRef.current.lerp(dollyLookVecRef.current, dollyBlend);
    }

    if (!initializedRef.current) {
      camera.position.copy(desiredPosRef.current);
      currentLookRef.current.copy(desiredLookRef.current);
      initializedRef.current = true;
    } else {
      const smoothRate = 6.5 + dollyBlend * 11.5;
      const alpha = 1 - Math.exp(-Math.min(delta, 0.05) * smoothRate);
      camera.position.lerp(desiredPosRef.current, alpha);
      currentLookRef.current.lerp(desiredLookRef.current, alpha);
    }

    camera.lookAt(currentLookRef.current);
  });

  return null;
}
