import * as THREE from 'three';
import { Canvas } from '@react-three/fiber';
import type { QualitySnapshot } from '../config/quality.config.ts';
import type { Locale } from '../i18n/types.ts';
import type { PavilionLayout } from './galleryLayout.ts';
import { PavilionWorld } from './PavilionWorld.tsx';

interface PavilionSceneProps {
  readonly layout: PavilionLayout;
  readonly quality: QualitySnapshot;
  readonly locale: Locale;
  readonly onReady: () => void;
}

/**
 * Contexto WebGL2 unico persistente de toda la aplicacion.
 * Habilita PCFSoftShadowMap para la luz proyectada del santuario y un pase HDR unico en high/medium.
 */
export default function PavilionScene({ layout, quality, locale, onReady }: PavilionSceneProps) {
  return (
    <Canvas
      shadows={quality.spec.enableShadows ? 'soft' : false}
      dpr={[quality.spec.dpr[0], quality.spec.dpr[1]]}
      camera={{
        fov: 36,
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
      <PavilionWorld layout={layout} quality={quality} locale={locale} onFirstFrame={onReady} />
    </Canvas>
  );
}
