import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import type { QualitySnapshot } from '../config/quality.config.ts';
import { ThresholdLabScene } from './ThresholdLabScene.tsx';

interface PavilionSceneProps {
  readonly quality: QualitySnapshot;
  readonly onReady: () => void;
}

/**
 * Contexto WebGL2 unico persistente de toda la aplicacion.
 * Descarta three/webgpu y transmission fisico para proteger <= 215 KB gzip y 60 FPS.
 */
export default function PavilionScene({ quality, onReady }: PavilionSceneProps) {
  return (
    <Canvas
      dpr={[quality.spec.dpr[0], quality.spec.dpr[1]]}
      camera={{ fov: 35, near: 0.1, far: 45, position: [1.52, 1.24, 3.25] }}
      gl={{
        antialias: quality.spec.antialias,
        powerPreference: 'high-performance',
        alpha: false,
        stencil: false,
        toneMapping: THREE.NoToneMapping,
      }}
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
        touchAction: 'pan-y',
      }}
    >
      <ThresholdLabScene quality={quality} onFirstFrame={onReady} />
    </Canvas>
  );
}
