import { describe, expect, it } from 'vitest';
import { parseUrlQualityFlags, resolveHardwareTier } from './quality.config.ts';

describe('quality.config v2 hardware tier resolution', () => {
  it('forces low for reduced motion, saveData, <=2GB memory, or <=2 cores', () => {
    expect(
      resolveHardwareTier({
        reducedMotion: true,
        saveData: false,
        deviceMemory: 16,
        hardwareConcurrency: 12,
        isMobileLike: false,
      }),
    ).toBe('low');

    expect(
      resolveHardwareTier({
        reducedMotion: false,
        saveData: true,
        deviceMemory: 8,
        hardwareConcurrency: 8,
        isMobileLike: false,
      }),
    ).toBe('low');

    expect(
      resolveHardwareTier({
        reducedMotion: false,
        saveData: false,
        deviceMemory: 2,
        hardwareConcurrency: 8,
        isMobileLike: false,
      }),
    ).toBe('low');

    expect(
      resolveHardwareTier({
        reducedMotion: false,
        saveData: false,
        deviceMemory: 8,
        hardwareConcurrency: 2,
        isMobileLike: false,
      }),
    ).toBe('low');
  });

  it('caps mobile/coarse viewports at medium even with >= 8 cores', () => {
    expect(
      resolveHardwareTier({
        reducedMotion: false,
        saveData: false,
        deviceMemory: 8,
        hardwareConcurrency: 8,
        isMobileLike: true,
      }),
    ).toBe('medium');
  });

  it('grants high only to fine-pointer desktop with >= 8 cores', () => {
    expect(
      resolveHardwareTier({
        reducedMotion: false,
        saveData: false,
        deviceMemory: 8,
        hardwareConcurrency: 8,
        isMobileLike: false,
      }),
    ).toBe('high');

    expect(
      resolveHardwareTier({
        reducedMotion: false,
        saveData: false,
        deviceMemory: 8,
        hardwareConcurrency: 4,
        isMobileLike: false,
      }),
    ).toBe('medium');
  });

  it('parses URL query flags cleanly', () => {
    expect(parseUrlQualityFlags('?tier=low&debug=1&no-intro=true')).toEqual({
      forcedTier: 'low',
      debugEnabled: true,
      noIntro: true,
    });
  });
});
