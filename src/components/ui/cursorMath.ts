export interface JellyMetrics {
  readonly angleDeg: number;
  readonly scaleX: number;
  readonly scaleY: number;
  readonly speed: number;
}

export interface RectBounds {
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

/**
 * Calcula la rotación y deformación elástica (squash & stretch) del halo exterior
 * según la velocidad del puntero en píxeles por segundo.
 */
export function computeJellyMetrics(
  vxPxPerSec: number,
  vyPxPerSec: number,
  prevAngleDeg: number,
  maxStretch = 0.36,
): JellyMetrics {
  const speed = Math.hypot(vxPxPerSec, vyPxPerSec);
  const angleDeg = speed > 45 ? (Math.atan2(vyPxPerSec, vxPxPerSec) * 180) / Math.PI : prevAngleDeg;
  const stretch = Math.min(speed / 2400, maxStretch);
  return {
    angleDeg,
    scaleX: 1 + stretch,
    scaleY: Math.max(0.68, 1 - stretch * 0.48),
    speed,
  };
}

/**
 * Atrae suavemente el centro del halo hacia el centro de un elemento interactivo
 * manteniendo el núcleo puntual exacto bajo el puntero real.
 */
export function computeMagneticPull(
  cursorX: number,
  cursorY: number,
  rect: RectBounds,
  pullFactor = 0.22,
): { readonly x: number; readonly y: number } {
  const centerX = rect.left + rect.width * 0.5;
  const centerY = rect.top + rect.height * 0.5;
  return {
    x: cursorX + (centerX - cursorX) * pullFactor,
    y: cursorY + (centerY - cursorY) * pullFactor,
  };
}
