import { beforeEach, describe, expect, it } from 'vitest';
import { FRAME_INPUT } from '../motion/atmosphereStore.ts';
import {
  TOTAL_EASTER_EGGS,
  closeTerminal,
  getEasterEggState,
  openTerminal,
  recordCopyStreak,
  resetEasterEggs,
  toggleOverdrive,
  toggleWireframe,
  triggerGravityPulse,
} from './easterEggStore.ts';

describe('hidden easter eggs state & shader flags', () => {
  beforeEach(() => {
    resetEasterEggs('es');
  });

  it('toggles 3D prism overdrive and syncs FRAME_INPUT without duplication', () => {
    const enabled = toggleOverdrive('es');
    expect(enabled).toBe(true);
    expect(FRAME_INPUT.easterOverdrive).toBe(1);
    expect(getEasterEggState().discovered).toEqual(['overdrive']);

    const disabled = toggleOverdrive('es');
    expect(disabled).toBe(false);
    expect(FRAME_INPUT.easterOverdrive).toBe(0);
    expect(getEasterEggState().discovered).toEqual(['overdrive']);
  });

  it('tracks all 4 unique discoveries across terminal/wireframe, pulse, overdrive, and copy-streak', () => {
    toggleOverdrive('en');
    openTerminal('en', true);
    expect(getEasterEggState().terminalOpen).toBe(true);
    expect(FRAME_INPUT.easterWireframe).toBe(1);

    triggerGravityPulse('en');
    expect(FRAME_INPUT.easterPulse).toBe(1);

    recordCopyStreak('en');
    expect(getEasterEggState().discovered).toHaveLength(TOTAL_EASTER_EGGS);

    closeTerminal();
    expect(getEasterEggState().terminalOpen).toBe(false);

    toggleWireframe('en', false);
    expect(FRAME_INPUT.easterWireframe).toBe(0);

    resetEasterEggs('en');
    expect(getEasterEggState().overdrive).toBe(false);
    expect(getEasterEggState().wireframe).toBe(false);
    expect(getEasterEggState().discovered).toHaveLength(0);
    expect(FRAME_INPUT.easterOverdrive).toBe(0);
    expect(FRAME_INPUT.easterWireframe).toBe(0);
    expect(FRAME_INPUT.easterPulse).toBe(0);
  });
});
