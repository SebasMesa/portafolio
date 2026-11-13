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
  getScrollLocationSnapshot,
  subscribeScrollLocation,
} from './scroll/scrollStore.ts';
import { useArchitecturalScroll } from './scroll/useArchitecturalScroll.ts';
import { useI18n } from './i18n/i18nContext.ts';
import { ArchitecturalPoster } from './components/ArchitecturalPoster.tsx';
import { SiteHeader } from './components/SiteHeader.tsx';
import { RoomNarrativeOverlay } from './components/RoomNarrativeOverlay.tsx';
import { preloadSecondaryPlaque } from './components/secondaryPlaqueLoader.ts';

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
  const { dict } = useI18n();
  const palette = getActivePalette();

  const layout = useMemo(() => computePavilionLayout(INITIAL_PROJECTS), []);
  const scrollerRef = useRef<HTMLElement | null>(null);

  const [mountScene, setMountScene] = useState<boolean>(false);
  const [sceneReady, setSceneReady] = useState<boolean>(false);

  const { scrollToRoom } = useArchitecturalScroll({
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

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  return (
    <>
      <ArchitecturalPoster isSceneReady={sceneReady} />

      <SiteHeader
        roomOrder={layout.roomOrder}
        activeRoomId={locationState.activeRoomId}
        onSelectRoom={scrollToRoom}
      />

      {mountScene ? (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <PavilionSceneLazy layout={layout} quality={quality} onReady={handleSceneReady} />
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
      />

      {quality.debugEnabled ? (
        <Suspense fallback={null}>
          <DebugHudLazy />
        </Suspense>
      ) : null}
    </>
  );
}
