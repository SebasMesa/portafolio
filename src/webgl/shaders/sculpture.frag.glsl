#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uPointer;
uniform float uScrollProgress;
uniform float uMaxSteps;
uniform float uEnableAO;
uniform float uEnableIridescence;

uniform vec3 uCoreColor;
uniform vec3 uCausticColor;
uniform vec3 uSheenColor;
uniform float uLightMode;
uniform float uIridescenceAmt;
uniform float uMorphShape;
uniform vec2 uSculptureOffset;
uniform float uEasterOverdrive;
uniform float uEasterWireframe;
uniform float uEasterPulse;

#define MAX_DIST 16.0
#define SURF_DIST 0.0022

mat2 rot2(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

float sMin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float sdSphere(vec3 p, float r) {
  return length(p) - r;
}

float sdTorus(vec3 p, vec2 t) {
  vec2 q = vec2(length(p.xz) - t.x, p.y);
  return length(q) - t.y;
}

vec3 twistY(vec3 p, float amt) {
  float c = cos(amt * p.y);
  float s = sin(amt * p.y);
  mat2 m = mat2(c, -s, s, c);
  return vec3(m * p.xz, p.y).xzy;
}

float intersectBoundingSphere(vec3 ro, vec3 rd, float r) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - r * r;
  float h = b * b - c;
  if (h < 0.0) return -1.0;
  return -b - sqrt(h);
}

float map(vec3 worldPos) {
  vec3 center = vec3(uSculptureOffset.x, 0.0, uSculptureOffset.y);
  vec3 p = worldPos - center;

  p.xz *= rot2(uTime * (0.22 + uEasterOverdrive * 0.45) + uPointer.x * 0.6);
  p.yz *= rot2(0.26 + sin(uTime * 0.17) * 0.12 - uPointer.y * 0.42);

  float w0 = clamp(1.0 - abs(uMorphShape - 0.0), 0.0, 1.0);
  float w1 = clamp(1.0 - abs(uMorphShape - 1.0), 0.0, 1.0);
  float w2 = clamp(1.0 - abs(uMorphShape - 2.0), 0.0, 1.0);
  float w3 = clamp(1.0 - abs(uMorphShape - 3.0), 0.0, 1.0);

  // Estado 0 (Hero): Torus retorcido + gotas de mercurio atraidas al cursor
  float d0 = 10.0;
  if (w0 > 0.001) {
    vec3 tp = twistY(p, 1.25 + sin(uTime * 0.4) * 0.28);
    float torus = sdTorus(tp, vec2(1.12, 0.29));
    vec3 dropA = p - vec3(sin(uTime * 0.7) * 1.15, cos(uTime * 0.56) * 0.72, sin(uTime * 0.42) * 0.55);
    vec3 dropB = p - vec3(cos(uTime * 0.6) * 0.92, sin(uTime * 0.8) * 0.94, cos(uTime * 0.5) * 0.68);
    vec3 cursorDrop = p - vec3(uPointer.x * 1.1, uPointer.y * 0.82, 0.42);
    float blobs = sMin(sdSphere(dropA, 0.44), sdSphere(dropB, 0.36), 0.56);
    blobs = sMin(blobs, sdSphere(cursorDrop, 0.31), 0.54);
    d0 = sMin(torus, blobs, 0.48);
  }

  // Estado 1 (Works): Doble bucle escultórico continuo fundido con núcleo suspendido
  float d1 = 10.0;
  if (w1 > 0.001) {
    float projectShift = uCoreColor.r * 2.2;

    vec3 q1 = p;
    q1.xy *= rot2(0.44 + uTime * 0.14 + projectShift);
    q1.yz *= rot2(0.30 + sin(uTime * 0.24) * 0.10);
    q1.y += sin(atan(q1.z, q1.x) * 2.0 + uTime * 0.52) * 0.12;
    float outerLoop = sdTorus(q1, vec2(1.16, 0.20));

    vec3 q2 = p;
    q2.xz *= rot2(-0.56 - uTime * 0.18 - projectShift * 0.65);
    q2.xy *= rot2(-0.46 + cos(uTime * 0.20) * 0.08);
    q2.y += cos(atan(q2.z, q2.x) * 2.0 - uTime * 0.42) * 0.09;
    float innerLoop = sdTorus(q2, vec2(0.84, 0.13));

    vec3 corePos = p - vec3(sin(uTime * 0.45) * 0.08, cos(uTime * 0.38) * 0.08, 0.0);
    float coreOrb = sdSphere(corePos, 0.42);

    float intertwined = sMin(outerLoop, innerLoop, 0.30);
    d1 = sMin(intertwined, coreOrb, 0.36) * 0.84;
  }

  // Estado 2 (Craft / About Stone): Orbe arquitectonico tallado por giroides
  float d2 = 10.0;
  if (w2 > 0.001) {
    float baseSphere = sdSphere(p, 1.22);
    float gyroid = abs(dot(sin(p * 2.75), cos(p.yzx * 2.75))) * 0.17;
    d2 = baseSphere + gyroid - 0.085;
  }

  // Estado 3 (Contact Dusk): Orbe platino central con halo orbital inclinado
  float d3 = 10.0;
  if (w3 > 0.001) {
    float orb = sdSphere(p, 0.78);
    vec3 hp = p;
    hp.xy *= rot2(0.42);
    hp.yz *= rot2(0.32 + sin(uTime * 0.35) * 0.11);
    float halo = sdTorus(hp, vec2(1.36, 0.095));
    vec3 sat = p - vec3(cos(uTime * 0.88) * 1.32, sin(uTime * 0.88) * 0.32, sin(uTime * 0.88) * 0.94);
    d3 = sMin(min(orb, halo), sdSphere(sat, 0.18), 0.24);
  }

  float weightSum = max(w0 + w1 + w2 + w3, 0.001);
  float resultD = (d0 * w0 + d1 * w1 + d2 * w2 + d3 * w3) / weightSum;
  if (uEasterPulse > 0.001) {
    resultD += sin(length(p) * 9.5 - uTime * 15.0) * uEasterPulse * 0.11;
  }
  return resultD;
}

vec3 calcNormal(vec3 p) {
  const vec2 e = vec2(0.002, -0.002);
  return normalize(
    e.xyy * map(p + e.xyy) +
    e.yyx * map(p + e.yyx) +
    e.yxy * map(p + e.yxy) +
    e.xxx * map(p + e.xxx)
  );
}

float calcAO(vec3 p, vec3 n) {
  if (uEnableAO < 0.5) return 1.0;
  float occ = 0.0;
  float sca = 1.0;
  for (int i = 0; i < 3; i++) {
    float h = 0.05 + 0.14 * float(i);
    float d = map(p + h * n);
    occ += (h - d) * sca;
    sca *= 0.62;
  }
  return clamp(1.0 - 2.1 * occ, 0.22, 1.0);
}

vec3 studioEnvMap(vec3 ref) {
  // Iluminacion fotografica continua de softbox (sin bandas duras tipo cebra)
  float horizon = smoothstep(-0.35, 0.75, ref.y);
  vec3 darkStudio = mix(vec3(0.002, 0.0025, 0.0035), vec3(0.032, 0.038, 0.048), horizon);

  float overhead = pow(clamp(dot(ref, normalize(vec3(0.35, 0.86, 0.36))), 0.0, 1.0), 8.0);
  float sidePanel = pow(clamp(dot(ref, normalize(vec3(-0.78, 0.35, 0.52))), 0.0, 1.0), 10.0);
  vec3 softbox = uSheenColor * (overhead * 0.78 + sidePanel * 0.42);

  return mix(darkStudio + softbox, vec3(0.76, 0.75, 0.72) + softbox * 0.38, uLightMode);
}

vec3 acesFilmic(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

void main() {
  float minDim = max(min(uResolution.x, uResolution.y), 1.0);
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / minDim;

  // Fondos calibrados en espacio lineal para #07080A (obsidian), #ECEAE4 (stone) y #FAFAF8 (paper)
  float heroFactor = clamp(1.0 - abs(uMorphShape - 0.0), 0.0, 1.0);
  vec3 darkBg = mix(vec3(0.0026, 0.0032, 0.0044), vec3(0.0009, 0.0011, 0.0016), smoothstep(0.0, 1.15, length(uv)));
  darkBg += uCausticColor * exp(-length(uv - uPointer * 0.35) * 2.8) * 0.008;
  if (uEasterPulse > 0.001) {
    darkBg += uCausticColor * exp(-abs(length(uv) - (1.0 - uEasterPulse) * 1.15) * 9.0) * uEasterPulse * 0.045;
  }
  vec3 stoneBg = mix(vec3(0.845, 0.832, 0.792), vec3(0.805, 0.792, 0.752), smoothstep(0.0, 1.25, length(uv)));
  vec3 paperBg = mix(vec3(0.964, 0.964, 0.954), vec3(0.916, 0.922, 0.916), smoothstep(0.0, 1.38, length(uv - vec2(0.18, 0.04))));
  vec3 lightBg = mix(stoneBg, paperBg, heroFactor);
  vec3 bgColor = mix(darkBg, lightBg, uLightMode);

  vec3 ro = vec3(uPointer.x * 0.34, uPointer.y * 0.22 - uScrollProgress * 0.15, 4.45);
  vec3 ta = vec3(uSculptureOffset.x * 0.25, 0.0, 0.0);
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = normalize(cross(uu, ww));
  vec3 rd = normalize(uv.x * uu + uv.y * vv + 1.65 * ww);

  vec3 col = bgColor;

  vec3 sphereCenter = vec3(uSculptureOffset.x, 0.0, uSculptureOffset.y);
  float tBound = intersectBoundingSphere(ro - sphereCenter, rd, 3.35);

  if (tBound > -0.5) {
    float t = max(tBound - 0.02, 0.0);
    int stepsLimit = int(uMaxSteps + 0.5);
    bool hit = false;

    for (int i = 0; i < 64; i++) {
      if (i >= stepsLimit) break;
      vec3 pos = ro + rd * t;
      float d = map(pos);
      if (abs(d) < SURF_DIST) {
        hit = true;
        break;
      }
      // Paso conservador 0.62 para cero cortes durante morphing y torsiones SDF
      t += d * 0.62;
      if (t > MAX_DIST) break;
    }

    if (hit) {
      vec3 pos = ro + rd * t;
      vec3 n = calcNormal(pos);
      vec3 ref = reflect(rd, n);
      float ao = calcAO(pos, n);

      vec3 lKey = normalize(vec3(3.4, 4.2, 3.2) - pos);
      vec3 lRim = normalize(vec3(-4.2, 1.4, -2.5) - pos);
      vec3 lFill = normalize(vec3(0.4, -3.5, 2.2) - pos);

      float diffKey = max(dot(n, lKey), 0.0);
      float diffFill = max(dot(n, lFill), 0.0);
      float specKey = pow(max(dot(ref, lKey), 0.0), 46.0);
      float specRim = pow(max(dot(ref, lRim), 0.0), 22.0);
      float fresnel = pow(1.0 - max(dot(n, -rd), 0.0), 3.6);

      vec3 env = studioEnvMap(ref);

      vec3 thinFilm = vec3(
        0.5 + 0.5 * cos(fresnel * 4.8 + uTime * 0.35 + 0.0),
        0.5 + 0.5 * cos(fresnel * 4.8 + uTime * 0.35 + 1.8),
        0.5 + 0.5 * cos(fresnel * 4.8 + uTime * 0.35 + 3.6)
      );
      float effectiveIrid = clamp(uEnableIridescence * uIridescenceAmt + uEasterOverdrive * 0.85, 0.0, 1.0);
      vec3 iridTint = mix(vec3(1.0), mix(uCausticColor, thinFilm, 0.36 + uEasterOverdrive * 0.54), effectiveIrid);

      float heroWeight = clamp(1.0 - abs(uMorphShape - 0.0), 0.0, 1.0);
      float worksWeight = clamp(1.0 - abs(uMorphShape - 1.0), 0.0, 1.0);
      vec3 metalDark = mix(uCoreColor * 0.25, env, 0.85) * iridTint * ao;
      metalDark += diffKey * uSheenColor * (0.05 + worksWeight * 0.02);
      metalDark += diffFill * uCoreColor * 0.14;
      metalDark += specKey * uSheenColor * (0.72 - heroWeight * 0.14 - worksWeight * 0.34);
      metalDark += specRim * uCausticColor * (0.48 + worksWeight * 0.12);
      metalDark = mix(metalDark, uCausticColor * 0.48 + uSheenColor * 0.22, fresnel * 0.54);

      if (uEasterOverdrive > 0.001) {
        vec3 prismCol = 0.5 + 0.5 * cos(vec3(0.0, 2.094, 4.188) + fresnel * 6.5 + dot(n, vec3(1.0, 0.7, 0.5)) * 2.2 + uTime * 1.15);
        metalDark = mix(metalDark, prismCol * (0.42 + 0.85 * fresnel) * ao + specKey * vec3(1.0) * 0.95, uEasterOverdrive * 0.78);
      }

      // Atenuacion obsidiana ahumada detras de Hero / Works / Contact para contraste nitido en texto
      float backdropAtten = mix(clamp(0.14 + uMorphShape * 0.15, 0.14, 0.50), 0.66, worksWeight);
      metalDark = mix(metalDark, bgColor, backdropAtten);

      vec3 pearlBase = mix(vec3(0.68, 0.67, 0.64), vec3(0.76, 0.79, 0.83), heroWeight);
      vec3 metalLight = mix(pearlBase, env, mix(0.64, 0.72, heroWeight)) * ao;
      metalLight += diffKey * vec3(1.0) * (0.14 * heroWeight);
      metalLight += specKey * vec3(1.0) * mix(0.42, 0.72, heroWeight);
      metalLight += specRim * uCausticColor * (0.34 * heroWeight);
      metalLight = mix(metalLight, uCausticColor * 0.36 + vec3(0.92), fresnel * mix(0.34, 0.50, heroWeight));

      vec3 surfaceCol = mix(metalDark, metalLight, uLightMode);
      float lightAtten = mix(0.56, 0.34, heroWeight);
      surfaceCol = mix(surfaceCol, bgColor, uLightMode * lightAtten);

      if (uEasterWireframe > 0.001) {
        vec3 grid = abs(fract(pos * 4.5) - 0.5);
        float lineDist = min(min(grid.x, grid.y), grid.z);
        float wire = 1.0 - smoothstep(0.012, 0.055, lineDist);
        vec3 wireCol = mix(vec3(0.31, 1.0, 0.69), vec3(0.02, 0.37, 0.27), uLightMode);
        surfaceCol = mix(surfaceCol, mix(surfaceCol * 0.42, wireCol * 1.35, wire), uEasterWireframe);
      }

      float edgeFade = smoothstep(0.0, 0.16, max(dot(n, -rd), 0.0));
      col = mix(bgColor, surfaceCol, mix(0.92, 1.0, edgeFade));
    }
  }

  col = acesFilmic(col);
  col = pow(col, vec3(1.0 / 2.2));

  float grainAmp = mix(0.012, 0.005, uLightMode);
  float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 120.0) - 0.5) * grainAmp;
  col = clamp(col + grain, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}
