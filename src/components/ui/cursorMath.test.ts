import { describe, expect, it } from 'vitest';
import { resolveCursorTarget, resolveRingTargetScale } from './cursorMath.ts';

describe('cursorMath target resolution & scale physics', () => {
  it('computes clean scale multipliers for default, pointer, pill, text, and pressed states', () => {
    expect(resolveRingTargetScale('default', false)).toBe(1.0);
    expect(resolveRingTargetScale('pointer', false)).toBe(1.55);
    expect(resolveRingTargetScale('pill', false)).toBe(0.72);
    expect(resolveRingTargetScale('default', true)).toBeCloseTo(0.78, 3);
    expect(resolveRingTargetScale('pointer', true)).toBeCloseTo(1.209, 3);
    expect(resolveRingTargetScale('text', false)).toBe(0.5);
  });

  it('returns default state safely when target element is null', () => {
    expect(resolveCursorTarget(null)).toEqual({ state: 'default', labelKind: null });
  });
});
