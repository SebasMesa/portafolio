import { describe, expect, it } from 'vitest';
import { computeJellyMetrics, computeMagneticPull } from './cursorMath.ts';

describe('cursorMath liquid physics helpers', () => {
  it('preserves previous angle and returns neutral scale at rest', () => {
    const metrics = computeJellyMetrics(0, 0, 32);
    expect(metrics.angleDeg).toBe(32);
    expect(metrics.scaleX).toBe(1);
    expect(metrics.scaleY).toBe(1);
  });

  it('clamps velocity stretch cleanly along the movement vector', () => {
    const fastRight = computeJellyMetrics(5000, 0, 0, 0.36);
    expect(fastRight.angleDeg).toBeCloseTo(0, 4);
    expect(fastRight.scaleX).toBeCloseTo(1.36, 4);
    expect(fastRight.scaleY).toBeGreaterThanOrEqual(0.68);
    expect(fastRight.scaleY).toBeLessThan(1);

    const fastDown = computeJellyMetrics(0, 1200, 0, 0.36);
    expect(fastDown.angleDeg).toBeCloseTo(90, 4);
    expect(fastDown.scaleX).toBeGreaterThan(1);
  });

  it('pulls halo coordinates softly toward an interactive element center', () => {
    const pulled = computeMagneticPull(
      100,
      100,
      { left: 100, top: 80, width: 100, height: 40 },
      0.2,
    );
    // Element center is (150, 100) -> 20% pull from (100, 100) gives (110, 100)
    expect(pulled.x).toBeCloseTo(110, 4);
    expect(pulled.y).toBeCloseTo(100, 4);
  });
});
