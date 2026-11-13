import { useCallback, useEffect, useRef, type RefObject } from 'react';
import type { PavilionLayout, RoomId } from '../scene/galleryLayout.ts';
import {
  computeTargetScrollTopPx,
  setDollyState,
  updateScrollFrame,
} from './scrollStore.ts';
import type { ScrollRuntimeController } from './initScrollRuntime.ts';

interface UseArchitecturalScrollOptions {
  readonly scrollerRef: RefObject<HTMLElement | null>;
  readonly layout: PavilionLayout;
  readonly reducedMotion: boolean;
  readonly baseSunElevationDeg: number;
}

export interface ArchitecturalScrollActions {
  readonly scrollToRoom: (roomId: RoomId, baySlug?: string, immediate?: boolean) => void;
  readonly beginDossierMotion: (baySlug: string, focusProgress: number) => void;
  readonly endDossierMotion: (restoreScrollTopPx?: number) => void;
}

/**
 * Orquestador React de la coreografia de desplazamiento:
 * difiere la carga del chunk Lenis/GSAP al primer frame tras LCP y sincroniza el estado sin re-renders por frame.
 */
export function useArchitecturalScroll(
  options: UseArchitecturalScrollOptions,
): ArchitecturalScrollActions {
  const { scrollerRef, layout, reducedMotion, baseSunElevationDeg } = options;
  const controllerRef = useRef<ScrollRuntimeController | null>(null);
  const pendingPausedRef = useRef<boolean>(false);
  const pendingDollyRef = useRef<{ slug: string; blend: number; durationSec: number } | null>(null);

  useEffect(() => {
    let cancelled = false;
    let activeController: ScrollRuntimeController | null = null;

    const rafId = window.requestAnimationFrame(() => {
      void import('./initScrollRuntime.ts').then(({ initScrollRuntime }) => {
        if (cancelled) return;
        const triggerEl = scrollerRef.current ?? document.documentElement;
        activeController = initScrollRuntime({
          triggerElement: triggerEl,
          layout,
          reducedMotion,
          baseSunElevationDeg,
        });
        controllerRef.current = activeController;

        if (pendingPausedRef.current) {
          activeController.pause();
        }
        const pendingDolly = pendingDollyRef.current;
        if (pendingDolly) {
          activeController.tweenDolly(
            pendingDolly.slug,
            pendingDolly.blend,
            pendingDolly.durationSec,
          );
          pendingDollyRef.current = null;
        }
      });
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      activeController?.destroy();
      controllerRef.current = null;
    };
  }, [baseSunElevationDeg, layout, reducedMotion, scrollerRef]);

  const scrollToRoom = useCallback(
    (roomId: RoomId, baySlug?: string, immediate = false) => {
      const targetProgress =
        baySlug !== undefined
          ? (layout.bays.find((bay) => bay.slug === baySlug)?.focusProgress ??
            layout.rooms[roomId].focusProgress)
          : layout.rooms[roomId].focusProgress;

      if (controllerRef.current) {
        controllerRef.current.scrollToProgress(targetProgress, immediate);
        return;
      }

      const topPx = computeTargetScrollTopPx(targetProgress);
      window.scrollTo({
        top: topPx,
        behavior: reducedMotion || immediate ? 'auto' : 'smooth',
      });
      updateScrollFrame(layout, targetProgress, 0, reducedMotion, baseSunElevationDeg);
    },
    [baseSunElevationDeg, layout, reducedMotion],
  );

  const beginDossierMotion = useCallback(
    (baySlug: string, focusProgress: number) => {
      pendingPausedRef.current = true;
      const durationSec = reducedMotion ? 0 : 0.75;

      // Garantiza que la camara parta del vano elegido si entra directo por URL (#obra/<slug>)
      const currentProgress = computeTargetScrollTopPx(focusProgress);
      if (Math.abs(window.scrollY - currentProgress) > 2 && window.scrollY < 4) {
        window.scrollTo({ top: currentProgress, behavior: 'auto' });
        updateScrollFrame(layout, focusProgress, 0, reducedMotion, baseSunElevationDeg);
      }

      if (controllerRef.current) {
        controllerRef.current.pause();
        controllerRef.current.tweenDolly(baySlug, 1, durationSec);
        return;
      }

      if (reducedMotion) {
        setDollyState(baySlug, 1);
      } else {
        setDollyState(baySlug, 0);
        pendingDollyRef.current = { slug: baySlug, blend: 1, durationSec };
      }
    },
    [baseSunElevationDeg, layout, reducedMotion],
  );

  const endDossierMotion = useCallback(
    (restoreScrollTopPx?: number) => {
      pendingPausedRef.current = false;
      pendingDollyRef.current = null;
      const durationSec = reducedMotion ? 0 : 0.65;

      if (restoreScrollTopPx !== undefined && Math.abs(window.scrollY - restoreScrollTopPx) > 1) {
        window.scrollTo({ top: restoreScrollTopPx, behavior: 'auto' });
      }

      if (controllerRef.current) {
        controllerRef.current.tweenDolly(null, 0, durationSec);
        controllerRef.current.resume();
        return;
      }

      setDollyState(null, 0);
    },
    [reducedMotion],
  );

  return { scrollToRoom, beginDossierMotion, endDossierMotion };
}
