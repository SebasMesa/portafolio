import { describe, expect, it } from 'vitest';
import { extractParticlesFromAlphaGrid, smoothstep, valueNoise2D } from './particleSampling.ts';

describe('particleSampling edge dissolution & density math', () => {
  it('computes bounded smoothstep and deterministic 2D noise', () => {
    expect(smoothstep(0, 1, -1)).toBe(0);
    expect(smoothstep(0, 1, 2)).toBe(1);
    const n1 = valueNoise2D(2.4, 3.1);
    const n2 = valueNoise2D(2.4, 3.1);
    expect(n1).toBe(n2);
    expect(n1).toBeGreaterThanOrEqual(0);
    expect(n1).toBeLessThanOrEqual(1);
  });

  it('extracts solid interior particles and localized dissolving wisps cleanly', () => {
    const w = 48;
    const h = 48;
    const alpha = new Uint8ClampedArray(w * h);

    // Dibuja un rectángulo sólido centrado dentro de un canvas de 48x48
    for (let y = 8; y < 40; y += 1) {
      for (let x = 8; x < 40; x += 1) {
        alpha[y * w + x] = 255;
      }
    }

    const result = extractParticlesFromAlphaGrid(alpha, w, h, 2, 1000);
    expect(result.count).toBeGreaterThan(100);
    expect(result.count).toBeLessThanOrEqual(1000);

    let solidInterior = 0;
    let edgeParticles = 0;

    for (let i = 0; i < result.count; i += 1) {
      expect(Number.isNaN(result.ox[i] ?? Number.NaN)).toBe(false);
      expect(Number.isNaN(result.oy[i] ?? Number.NaN)).toBe(false);
      if ((result.driftAmp[i] ?? 0) === 0) {
        solidInterior += 1;
      } else {
        edgeParticles += 1;
      }
    }

    expect(solidInterior).toBeGreaterThan(0);
    expect(edgeParticles).toBeGreaterThan(0);
  });
});
