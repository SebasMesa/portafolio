import { SecretTerminal } from './SecretTerminal.tsx';
import { SecretToast } from './SecretToast.tsx';

interface SecretLayerProps {
  readonly reducedMotion: boolean;
  readonly onOpenWork: (slug: string) => void;
}

/** Trucos ocultos: se descargan solo la primera vez que alguien activa uno. */
export default function SecretLayer({ reducedMotion, onOpenWork }: SecretLayerProps) {
  return (
    <>
      <SecretToast reducedMotion={reducedMotion} />
      <SecretTerminal reducedMotion={reducedMotion} onOpenWork={onOpenWork} />
    </>
  );
}
