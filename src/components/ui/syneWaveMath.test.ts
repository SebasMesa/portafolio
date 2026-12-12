import { describe, expect, it } from 'vitest';
import {
  SYNE_MAX_WEIGHT,
  SYNE_MIN_WEIGHT,
  clampWeight,
  computeGlyphProximityTarget,
  computeRippleImpulse,
} from './syneWaveMath.ts';

describe('syneWaveMath kinetic variable-axis proximity physics', () => {
  it('clamps weights strictly within Syne Variable axis bounds (400..800)', () => {
    expect(clampWeight(100)).toBe(SYNE_MIN_WEIGHT);
    expect(clampWeight(950)).toBe(SYNE_MAX_WEIGHT);
    expect(clampWeight(620)).toBe(620);
  });

  it('expands glyphs to 800 under direct pointer focus and settles cleanly beyond falloff', () => {
    const center = computeGlyphProximityTarget(0, 180, 500);
    expect(center.weight).toBeGreaterThan(790);
    expect(center.weight).toBeLessThanOrEqual(800);
    expect(center.liftPx).toBeGreaterThan(6);
    expect(center.energy).toBeCloseTo(1, 2);

    const far = computeGlyphProximityTarget(360, 180, 500);
    expect(far.weight).toBe(500);
    expect(far.liftPx).toBe(0);
    expect(far.energy).toBe(0);
  });

  it('creates a subtle outer compression trough on bold resting glyphs', () => {
    const ring = computeGlyphProximityTarget(170, 180, 740);
    expect(ring.weight).toBeLessThan(740);
    expect(ring.weight).toBeGreaterThanOrEqual(SYNE_MIN_WEIGHT);
  });

  it('propagates and decays click ripple impulses smoothly across glyph indices', () => {
    const atOrigin = computeRippleImpulse(3, 3, 0.02);
    const awaySoon = computeRippleImpulse(7, 3, 0.02);
    const awayLater = computeRippleImpulse(7, 3, 0.27);
    const expired = computeRippleImpulse(3, 3, 1.5);

    expect(atOrigin).toBeGreaterThan(awaySoon);
    expect(awayLater).toBeGreaterThan(awaySoon);
    expect(expired).toBe(0);
  });
});
