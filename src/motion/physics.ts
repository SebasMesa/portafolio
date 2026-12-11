/**
 * Proyección exponencial de momento (Apple Designing Fluid Interfaces).
 * Calcula dónde aterrizaría un elemento tras soltar un gesto con velocidad dada.
 */
export function projectMomentum(velocityPxPerSec: number, decelerationRate = 0.998): number {
  if (!Number.isFinite(velocityPxPerSec)) return 0;
  return ((velocityPxPerSec / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Resistencia elástica progresiva en límites (Apple rubber-banding).
 */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  if (!Number.isFinite(overshoot) || dimension <= 0) return 0;
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}
