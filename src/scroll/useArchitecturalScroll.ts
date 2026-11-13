import { useCallback, useEffect, useRef, type RefObject } from 'react';
import type { PavilionLayout, RoomId } from '../scene/galleryLayout.ts';
import { computeTargetScrollTopPx, updateScrollFrame } from './scrollStore.ts';
import type { ScrollRuntimeController } from './initScrollRuntime.ts';

interface UseArchitecturalScrollOptions {
  readonly scrollerRef: RefObject<HTMLElement | null>;
  readonly layout: PavilionLayout;
  readonly reducedMotion: boolean;
  readonly baseSunElevationDeg: number;
}

export interface ArchitecturalScrollActions {
  readonly scrollToRoom: (roomId: RoomId, baySlug?: string) => void;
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
    (roomId: RoomId, baySlug?: string) => {
      const targetProgress =
        baySlug !== undefined
          ? (layout.bays.find((bay) => bay.slug === baySlug)?.focusProgress ??
            layout.rooms[roomId].focusProgress)
          : layout.rooms[roomId].focusProgress;

      if (controllerRef.current) {
        controllerRef.current.scrollToProgress(targetProgress);
        return;
      }

      const topPx = computeTargetScrollTopPx(targetProgress);
      window.scrollTo({
        top: topPx,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
      updateScrollFrame(layout, targetProgress, 0, reducedMotion, baseSunElevationDeg);
    },
    [baseSunElevationDeg, layout, reducedMotion],
  );

  return { scrollToRoom };
}
