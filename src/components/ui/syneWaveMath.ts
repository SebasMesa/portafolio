export const SYNE_MIN_WEIGHT = 400;
export const SYNE_MAX_WEIGHT = 800;

export interface GlyphWaveTarget {
  readonly weight: number;
  readonly liftPx: number;
  readonly energy: number;
}

export function clampWeight(value: number): number {
  return Math.min(Math.max(value, SYNE_MIN_WEIGHT), SYNE_MAX_WEIGHT);
}

/**
 * Perfil de onda líquida ("Mexican-hat" suave) optimizado para el eje `wght` (400–800) de Syne Variable:
 * - Bajo el puntero: expande el trazo hasta 800 (su geometría escultórica más ancha) con elevación sutil.
 * - En el anillo adyacente: comprime ligeramente el peso hacia 440, creando un oleaje orgánico real
 *   sin desbordar ni fracturar la lectura.
 */
export function computeGlyphProximityTarget(
  distancePx: number,
  radiusPx: number,
  restWeight: number,
): GlyphWaveTarget {
  const safeRadius = Math.max(radiusPx, 1);
  if (distancePx >= safeRadius * 1.45) {
    return { weight: clampWeight(restWeight), liftPx: 0, energy: 0 };
  }

  const u = Math.max(distancePx, 0) / safeRadius;
  const peak = Math.exp(-u * u * 3.1);
  const ringDelta = u - 0.92;
  const trough = Math.exp(-ringDelta * ringDelta * 7.2) * 0.34;

  const boostToMax = (SYNE_MAX_WEIGHT - restWeight) * peak;
  const pullToLight = (restWeight - 430) * trough;
  const targetWeight = clampWeight(restWeight + boostToMax - pullToLight);

  const liftPx = peak * 7.5;
  const energy = Math.min(Math.max(peak, 0), 1);

  return {
    weight: targetWeight,
    liftPx,
    energy,
  };
}

/**
 * Calcula una onda elástica radial cuando el usuario hace clic sobre una letra
 * o dispara el pulso gravitacional secreto en el Hero.
 */
export function computeRippleImpulse(
  glyphIndex: number,
  originIndex: number,
  elapsedSec: number,
): number {
  if (elapsedSec < 0 || elapsedSec > 1.25) {
    return 0;
  }
  const distSteps = Math.abs(glyphIndex - originIndex);
  const waveFront = elapsedSec * 15.0;
  const delta = distSteps - waveFront;
  const envelope = Math.exp(-delta * delta * 0.55) * Math.exp(-elapsedSec * 2.8);
  return Math.min(Math.max(envelope, 0), 1);
}
