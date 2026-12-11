import { describe, expect, it } from 'vitest';
import { clampDpr, computePointerImpulse, expDecay } from './opticalMath.ts';
import { projectMomentum, rubberband } from '../motion/physics.ts';

describe('optical & fluid physics math helpers', () => {
  it('interpolates monotonically with frame-rate independent exponential decay', () => {
    const a = expDecay(0, 1, 4, 0.016);
    const b = expDecay(0, 1, 4, 0.5);
    expect(a).toBeGreaterThan(0);
    expect(a).toBeLessThan(b);
    expect(b).toBeLessThan(1);
    expect(expDecay(0.4, 1, 4, 0)).toBe(0.4);
  });

  it('clamps DPR and pointer impulse safely without NaN', () => {
    expect(clampDpr(3, 1.5)).toBe(1.5);
    expect(clampDpr(0.5, 1.5)).toBe(1);
    expect(clampDpr(Number.NaN, 1.5)).toBe(1);

    expect(computePointerImpulse(0, 0)).toBe(0);
    expect(computePointerImpulse(10, 10)).toBe(1);
  });

  it('projects Apple momentum and rubber-bands negative overshoot progressively', () => {
    expect(projectMomentum(500, 0.998)).toBeCloseTo(249.5, 1);
    expect(projectMomentum(0, 0.998)).toBe(0);

    const soft = rubberband(-60, 240);
    const harder = rubberband(-240, 240);
    expect(soft).toBeLessThan(0);
    expect(harder).toBeLessThan(soft);
    expect(Math.abs(harder)).toBeLessThan(240);
  });
});
