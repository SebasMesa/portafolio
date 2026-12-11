/**
 * Interpolación exponencial independiente de FPS.
 */
export function expDecay(current: number, target: number, lambda: number, dt: number): number {
  if (dt <= 0) return current;
  return target + (current - target) * Math.exp(-lambda * dt);
}

/**
 * Acota el devicePixelRatio dentro del rango [1, maxDpr].
 */
export function clampDpr(devicePixelRatio: number, maxDpr: number): number {
  const safeDpr = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  const safeMax = Number.isFinite(maxDpr) && maxDpr >= 1 ? maxDpr : 1;
  return Math.min(Math.max(safeDpr, 1), safeMax);
}

/**
 * Normaliza la magnitud de velocidad del puntero para inyectar energía óptica acotada al FBO.
 */
export function computePointerImpulse(vx: number, vy: number, maxSpeed = 2.4): number {
  const speed = Math.hypot(vx, vy);
  if (!Number.isFinite(speed) || speed <= 0) return 0;
  return Math.min(speed / Math.max(maxSpeed, 0.001), 1);
}
