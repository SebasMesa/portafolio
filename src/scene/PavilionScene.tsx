import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import type { QualitySnapshot } from '../config/quality.config.ts';
import type { PavilionLayout } from './galleryLayout.ts';
import { PavilionWorld } from './PavilionWorld.tsx';

interface PavilionSceneProps {
  readonly layout: PavilionLayout;
  readonly quality: QualitySnapshot;
  readonly onReady: () => void;
}

/**
 * Contexto WebGL2 unico persistente de toda la aplicacion.
 * Ejecuta las 4 estancias arquitectonicas en una sola instancia sin FBOs.
 */
export default function PavilionScene({ layout, quality, onReady }: PavilionSceneProps) {
  return (
    <Canvas
      dpr={[quality.spec.dpr[0], quality.spec.dpr[1]]}
      camera={{
        fov: 35,
        near: 0.1,
        far: 65,
        position: [...layout.rooms.I.staticPose.position],
      }}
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
      <PavilionWorld layout={layout} quality={quality} onFirstFrame={onReady} />
    </Canvas>
  );
}
