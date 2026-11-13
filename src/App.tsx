import {
  Component,
  lazy,
  startTransition,
  Suspense,
  useCallback,
  useMemo,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { getActivePalette } from './config/theme.config.ts';
import { getQualitySnapshot, subscribeQuality } from './config/quality.config.ts';
import { INITIAL_PROJECTS } from './content/projectsIndex.ts';
import { computePavilionLayout } from './scene/galleryLayout.ts';
import {
  computeTargetScrollTopPx,
  getScrollLocationSnapshot,
  subscribeScrollLocation,
} from './scroll/scrollStore.ts';
import { useArchitecturalScroll } from './scroll/useArchitecturalScroll.ts';
import {
  disposeAcousticsBridge,
  emitAcousticPulse,
  syncAcousticsReducedMotion,
} from './audio/audioBridge.ts';
import { useI18n } from './i18n/i18nContext.ts';
import { ArchitecturalPoster } from './components/ArchitecturalPoster.tsx';
import { SiteHeader } from './components/SiteHeader.tsx';
import { RoomNarrativeOverlay } from './components/RoomNarrativeOverlay.tsx';
import { preloadSecondaryPlaque } from './components/secondaryPlaqueLoader.ts';
import { ProjectDossierLazy, preloadProjectDossier } from './components/projectDossierLoader.ts';

function parseProjectHashSlug(hash: string): string | null {
  const match = /^#obra\/([a-z0-9-]+)$/.exec(hash);
  const candidate = match?.[1] ?? null;
  if (!candidate) return null;
  return INITIAL_PROJECTS.some((project) => project.slug === candidate) ? candidate : null;
}

const PavilionSceneLazy = lazy(() => import('./scene/PavilionScene.tsx'));
const DebugHudLazy = lazy(() =>
  import('./components/DebugHud.tsx').then((module) => ({ default: module.DebugHud })),
);

interface SceneErrorBoundaryProps {
  readonly children: ReactNode;
}

interface SceneErrorBoundaryState {
  readonly hasError: boolean;
}

class SceneErrorBoundary extends Component<SceneErrorBoundaryProps, SceneErrorBoundaryState> {
  public override state: SceneErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true };
  }

  public override render(): ReactNode {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

export function App() {
  const quality = useSyncExternalStore(subscribeQuality, getQualitySnapshot);
  const locationState = useSyncExternalStore(subscribeScrollLocation, getScrollLocationSnapshot);
  const { locale, dict } = useI18n();
  const palette = getActivePalette();

  const layout = useMemo(() => computePavilionLayout(INITIAL_PROJECTS), []);
  const scrollerRef = useRef<HTMLElement | null>(null);

  const [mountScene, setMountScene] = useState<boolean>(false);
  const [sceneReady, setSceneReady] = useState<boolean>(false);
  const [activeDossierSlug, setActiveDossierSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? parseProjectHashSlug(window.location.hash) : null,
  );

  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const savedScrollTopRef = useRef<number | null>(null);
  const activeDossierRef = useRef<string | null>(activeDossierSlug);
  const initialHashAppliedRef = useRef<boolean>(false);
  const prevRoomRef = useRef(locationState.activeRoomId);

  useEffect(() => {
    activeDossierRef.current = activeDossierSlug;
  }, [activeDossierSlug]);

  useEffect(() => {
    syncAcousticsReducedMotion(quality.reducedMotion);
  }, [quality.reducedMotion]);

  useEffect(() => {
    if (locationState.activeRoomId !== prevRoomRef.current) {
      prevRoomRef.current = locationState.activeRoomId;
      emitAcousticPulse('room');
    }
  }, [locationState.activeRoomId]);

  useEffect(() => {
    return () => {
      disposeAcousticsBridge();
    };
  }, []);

  const { scrollToRoom, beginDossierMotion, endDossierMotion } = useArchitecturalScroll({
    scrollerRef,
    layout,
    reducedMotion: quality.reducedMotion,
    baseSunElevationDeg: palette.shader.sunElevationDeg,
  });

  // Diferimos descarga WebGL2 y placa secundaria tras el primer paint LCP (< 300 ms)
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
      preloadSecondaryPlaque();
      startTransition(() => {
        setMountScene(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleBeforeOpenProject = useCallback((triggerEl: HTMLElement | null) => {
    lastFocusedRef.current = triggerEl;
    savedScrollTopRef.current = window.scrollY;
    preloadProjectDossier();
  }, []);

  const openDossierSlug = useCallback(
    (slug: string, isInitialEntry: boolean) => {
      const bay = layout.bays.find((item) => item.slug === slug);
      preloadProjectDossier();
      if (!isInitialEntry) {
        emitAcousticPulse('dossier');
      }
      if (bay) {
        if (savedScrollTopRef.current === null) {
          savedScrollTopRef.current =
            isInitialEntry || window.scrollY < 4
              ? computeTargetScrollTopPx(bay.focusProgress)
              : window.scrollY;
        }
        if (isInitialEntry) {
          scrollToRoom('II', bay.slug, true);
        }
        beginDossierMotion(bay.slug, bay.focusProgress);
      }
    },
    [beginDossierMotion, layout.bays, scrollToRoom],
  );

  // Sincronia inicial si entra directamente con URL profunda #obra/<slug>
  useEffect(() => {
    if (initialHashAppliedRef.current) return;
    initialHashAppliedRef.current = true;
    if (activeDossierSlug) {
      openDossierSlug(activeDossierSlug, true);
    }
  }, [activeDossierSlug, openDossierSlug]);

  const finishDossierClose = useCallback(
    (closingSlug: string, clearUrlHash: boolean) => {
      const restoreTop = savedScrollTopRef.current ?? undefined;
      const restoreTarget = lastFocusedRef.current;
      savedScrollTopRef.current = null;
      lastFocusedRef.current = null;
      setActiveDossierSlug(null);
      emitAcousticPulse('dossier');

      if (clearUrlHash && window.location.hash.startsWith('#obra/')) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }

      endDossierMotion(restoreTop);
      window.requestAnimationFrame(() => {
        if (restoreTarget?.isConnected) {
          restoreTarget.focus();
          return;
        }
        (
          document.querySelector<HTMLElement>(`[data-testid="open-bay-${closingSlug}"]`) ??
          document.getElementById('room-narrative-region')
        )?.focus();
      });
    },
    [endDossierMotion],
  );

  const handleCloseDossier = useCallback(() => {
    const closingSlug = activeDossierRef.current;
    if (closingSlug) finishDossierClose(closingSlug, true);
  }, [finishDossierClose]);

  useEffect(() => {
    const onHashChange = (): void => {
      const nextSlug = parseProjectHashSlug(window.location.hash);
      const prevSlug = activeDossierRef.current;

      if (nextSlug !== null && nextSlug !== prevSlug) {
        if (lastFocusedRef.current === null && document.activeElement instanceof HTMLElement) {
          lastFocusedRef.current = document.activeElement;
        }
        openDossierSlug(nextSlug, false);
        setActiveDossierSlug(nextSlug);
      } else if (nextSlug === null && prevSlug !== null) {
        finishDossierClose(prevSlug, false);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [finishDossierClose, openDossierSlug]);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const isDossierOpen = activeDossierSlug !== null;

  return (
    <>
      <div inert={isDossierOpen}>
        <ArchitecturalPoster isSceneReady={sceneReady} />

        <SiteHeader
          roomOrder={layout.roomOrder}
          activeRoomId={locationState.activeRoomId}
          reducedMotion={quality.reducedMotion}
          onSelectRoom={scrollToRoom}
        />

        {mountScene ? (
          <SceneErrorBoundary>
            <Suspense fallback={null}>
              <PavilionSceneLazy
                layout={layout}
                quality={quality}
                locale={locale}
                onReady={handleSceneReady}
              />
            </Suspense>
          </SceneErrorBoundary>
        ) : null}

        <main id="main-content" ref={scrollerRef} className="scrollTrack">
          {layout.roomOrder.map((roomId) => {
            const room = layout.rooms[roomId];
            return (
              <section
                key={roomId}
                id={`estancia-${roomId}`}
                aria-label={dict.rooms[roomId].fullTitle}
                className="scrollRoomSection"
                style={{ minBlockSize: `${String(room.scrollWeightVh)}vh` }}
              />
            );
          })}
        </main>

        <RoomNarrativeOverlay
          layout={layout}
          activeRoomId={locationState.activeRoomId}
          activeBaySlug={locationState.activeBaySlug}
          reducedMotion={quality.reducedMotion}
          onSelectRoom={scrollToRoom}
          onBeforeOpenProject={handleBeforeOpenProject}
        />
      </div>

      {activeDossierSlug !== null ? (
        <Suspense fallback={null}>
          <ProjectDossierLazy
            slug={activeDossierSlug}
            reducedMotion={quality.reducedMotion}
            onClose={handleCloseDossier}
          />
        </Suspense>
      ) : null}

      {quality.debugEnabled ? (
        <Suspense fallback={null}>
          <DebugHudLazy />
        </Suspense>
      ) : null}
    </>
  );
}
