import { describe, expect, it } from 'vitest';
import { FRAME_INPUT, getAtmosphereState } from './atmosphereStore.ts';
import {
  evaluateCenteredPieceInside,
  registerFlippablePiece,
  updateFlippablePieceState,
} from './insideCoordinator.ts';

function createFakeElement(top: number, bottom: number): HTMLElement {
  return {
    getBoundingClientRect: () => ({
      top,
      bottom,
      height: bottom - top,
      left: 0,
      right: 300,
      width: 300,
      x: 0,
      y: top,
      toJSON: () => ({}),
    }),
  } as unknown as HTMLElement;
}

describe('insideCoordinator', () => {
  it('activates sculpture inside state only when the most centered visible piece is inside', () => {
    const elA = createFakeElement(220, 620); // center 420 (dist 20 from 400)
    const elB = createFakeElement(500, 900); // spans central reading band (< 576 and > 224), center 700

    const unregA = registerFlippablePiece('a', () => elA, false);
    const unregB = registerFlippablePiece('b', () => elB, true);

    expect(evaluateCenteredPieceInside(800)).toBe(false);
    expect(FRAME_INPUT.inside).toBe(0);

    updateFlippablePieceState('a', true);
    expect(evaluateCenteredPieceInside(800)).toBe(true);
    expect(FRAME_INPUT.inside).toBe(1);
    expect(getAtmosphereState().sculptureInside).toBe(true);

    unregA();
    // B occupies the central reading band and is inside
    expect(evaluateCenteredPieceInside(800)).toBe(true);
    expect(FRAME_INPUT.inside).toBe(1);

    unregB();
    expect(evaluateCenteredPieceInside(800)).toBe(false);
    expect(FRAME_INPUT.inside).toBe(0);
    expect(getAtmosphereState().sculptureInside).toBe(false);
  });

  it('ignores an inside piece that only peeks at the very top or bottom edge of the viewport', () => {
    const peekingTop = createFakeElement(-420, 120); // bottom 120 <= 224 (28% of 800)
    const unreg = registerFlippablePiece('peek', () => peekingTop, true);

    expect(evaluateCenteredPieceInside(800)).toBe(false);
    expect(FRAME_INPUT.inside).toBe(0);

    unreg();
  });

  it('drops sculpture inside state when an inside piece scrolls offscreen', () => {
    const offscreen = createFakeElement(900, 1300);
    const unreg = registerFlippablePiece('off', () => offscreen, true);

    expect(evaluateCenteredPieceInside(800)).toBe(false);
    expect(FRAME_INPUT.inside).toBe(0);

    unreg();
  });
});
