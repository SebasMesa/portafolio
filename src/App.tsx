import {
  Component,
  lazy,
  startTransition,
  Suspense,
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { getQualitySnapshot, subscribeQuality } from './config/quality.config.ts';
import { ArchitecturalPoster } from './components/ArchitecturalPoster.tsx';
import { ThresholdHeroOverlay } from './components/ThresholdHeroOverlay.tsx';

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
  const [mountScene, setMountScene] = useState<boolean>(false);
  const [sceneReady, setSceneReady] = useState<boolean>(false);

  // Diferimos la descarga e inicializacion del chunk WebGL2 justo tras el primer paint LCP
  useEffect(() => {
    const rafId = window.requestAnimationFrame(() => {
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

      {mountScene ? (
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <PavilionSceneLazy quality={quality} onReady={handleSceneReady} />
          </Suspense>
        </SceneErrorBoundary>
      ) : null}

      <ThresholdHeroOverlay reducedMotion={quality.reducedMotion} />

      {quality.debugEnabled ? (
        <Suspense fallback={null}>
          <DebugHudLazy />
        </Suspense>
      ) : null}
    </>
  );
}
