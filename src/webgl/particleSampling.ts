function toFloat32(list: readonly number[]): Float32Array {
  return new Float32Array(list);
}

export interface SampledParticleSet {
  readonly count: number;
  readonly ox: Float32Array;
  readonly oy: Float32Array;
  readonly size: Float32Array;
  readonly baseAlpha: Float32Array;
  readonly shade: Float32Array;
  readonly driftAmp: Float32Array;
  readonly driftPhase: Float32Array;
  readonly dissolveAmt: Float32Array;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = Math.max(edge1 - edge0, 1e-6);
  const t = Math.min(Math.max((x - edge0) / denom, 0), 1);
  return t * t * (3 - 2 * t);
}

function hash2i(ix: number, iy: number): number {
  const h = Math.sin(ix * 127.1 + iy * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

export function valueNoise2D(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;

  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);

  const a = hash2i(ix, iy);
  const b = hash2i(ix + 1, iy);
  const c = hash2i(ix, iy + 1);
  const d = hash2i(ix + 1, iy + 1);

  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function sampleAlphaAt(
  alphaGrid: Uint8ClampedArray,
  width: number,
  height: number,
  x: number,
  y: number,
): number {
  if (x < 0 || y < 0 || x >= width || y >= height) return 0;
  return alphaGrid[y * width + x] ?? 0;
}

/**
 * Extrae una nube densa de partículas desde un mapa alpha rasterizado:
 * - El interior usa partículas fuertemente superpuestas (tipografía sólida y nítida)
 * - Zonas orgánicas aisladas del borde generan polvo sutilmente difuminado
 */
export function extractParticlesFromAlphaGrid(
  alphaGrid: Uint8ClampedArray,
  width: number,
  height: number,
  initialStep: number,
  maxParticles: number,
): SampledParticleSet {
  const safeStep = Math.max(1, Math.round(initialStep));
  const safeMax = Math.max(16, Math.round(maxParticles));

  let step = safeStep;

  // Escala el paso automáticamente solo si la cantidad supera maxParticles
  for (let attempt = 0; attempt < 4; attempt += 1) {
    let approxHits = 0;
    for (let y = 0; y < height; y += step) {
      const rowOffset = y * width;
      for (let x = 0; x < width; x += step) {
        if ((alphaGrid[rowOffset + x] ?? 0) > 68) {
          approxHits += 1;
        }
      }
    }
    if (approxHits * 1.18 <= safeMax) break;
    step += 1;
  }

  const oxList: number[] = [];
  const oyList: number[] = [];
  const sizeList: number[] = [];
  const alphaList: number[] = [];
  const shadeList: number[] = [];
  const driftAmpList: number[] = [];
  const driftPhaseList: number[] = [];
  const dissolveList: number[] = [];

  const invW = 1 / Math.max(width, 1);
  const invH = 1 / Math.max(height, 1);

  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      if (oxList.length >= safeMax) break;

      const alpha = sampleAlphaAt(alphaGrid, width, height, x, y);
      if (alpha <= 68) continue;

      const left = sampleAlphaAt(alphaGrid, width, height, x - step, y);
      const right = sampleAlphaAt(alphaGrid, width, height, x + step, y);
      const up = sampleAlphaAt(alphaGrid, width, height, x, y - step);
      const down = sampleAlphaAt(alphaGrid, width, height, x, y + step);
      const minCardinal = Math.min(left, right, up, down);
      const isEdge = minCardinal < 105;

      const nx = x * invW;
      const ny = y * invH;
      const organicField = valueNoise2D(nx * 5.6 + 1.3, ny * 3.8 + 4.7);
      const dissolveZone = isEdge ? smoothstep(0.46, 0.86, organicField) : 0;

      // Iluminación vertical sutil para relieve escultórico
      const shade = Math.min(Math.max(0.8 + (1 - ny) * 0.2, 0.72), 1.0);
      const jitter = hash2i(x * 7 + 3, y * 13 + 11);

      if (!isEdge) {
        oxList.push(x);
        oyList.push(y);
        sizeList.push(Math.max(1.3, step * 0.92));
        alphaList.push(Math.min(1, alpha / 225));
        shadeList.push(shade);
        driftAmpList.push(0);
        driftPhaseList.push(jitter * Math.PI * 2);
        dissolveList.push(0);
        continue;
      }

      // Vector saliente desde el borde de la letra hacia el exterior
      const rawGx = left - right;
      const rawGy = up - down;
      const gradLen = Math.hypot(rawGx, rawGy);
      const gx = gradLen > 1 ? rawGx / gradLen : (hash2i(x, y + 19) - 0.5) * 2;
      const gy = gradLen > 1 ? rawGy / gradLen : (hash2i(x + 29, y) - 0.5) * 2;

      const edgeAlphaFactor = Math.min(1, alpha / 235);
      if (dissolveZone <= 0.14) {
        oxList.push(x);
        oyList.push(y);
        sizeList.push(Math.max(1.2, step * 0.78));
        alphaList.push(edgeAlphaFactor * 0.92);
        shadeList.push(shade);
        driftAmpList.push(0.16);
        driftPhaseList.push(jitter * Math.PI * 2);
        dissolveList.push(0.04);
      } else {
        // Partícula fina en bordes de dispersión al interactuar
        const basePush = dissolveZone * (0.8 + jitter * 1.8);
        oxList.push(x + gx * basePush);
        oyList.push(y + gy * basePush);
        sizeList.push(Math.max(1.15, step * 0.72));
        alphaList.push(edgeAlphaFactor * 0.86);
        shadeList.push(shade);
        driftAmpList.push(0.45 + dissolveZone * 1.4);
        driftPhaseList.push(jitter * Math.PI * 2);
        dissolveList.push(dissolveZone * 0.6);

        if (oxList.length < safeMax) {
          const randDist = hash2i(x * 17 + 5, y * 23 + 9);
          const randSpread = hash2i(x * 31 + 7, y * 41 + 3) - 0.5;
          const outward = (2.5 + randDist * 7.5) * dissolveZone;
          const tangentX = -gy * randSpread * 5.0;
          const tangentY = gx * randSpread * 5.0;

          oxList.push(x + gx * outward + tangentX);
          oyList.push(y + gy * outward + tangentY);
          sizeList.push(Math.max(1.0, step * (0.45 + randDist * 0.35)));
          alphaList.push(0.42 + (1 - randDist) * 0.44);
          shadeList.push(Math.min(1, shade + 0.05));
          driftAmpList.push(1.2 + randDist * 2.4);
          driftPhaseList.push((jitter + randDist) * Math.PI * 2);
          dissolveList.push(dissolveZone);
        }
      }
    }
    if (oxList.length >= safeMax) break;
  }

  return {
    count: oxList.length,
    ox: toFloat32(oxList),
    oy: toFloat32(oyList),
    size: toFloat32(sizeList),
    baseAlpha: toFloat32(alphaList),
    shade: toFloat32(shadeList),
    driftAmp: toFloat32(driftAmpList),
    driftPhase: toFloat32(driftPhaseList),
    dissolveAmt: toFloat32(dissolveList),
  };
}
