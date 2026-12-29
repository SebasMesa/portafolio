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
uniform float uInside;
uniform float uAlphaMode;
uniform float uEasterOverdrive;
uniform float uEasterWireframe;
uniform float uEasterPulse;

#define MAX_DIST 16.0
#define SURF_DIST 0.0032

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

float intersectBoundingSphere(vec3 ro, vec3 rd, float r) {
  float b = dot(ro, rd);
  float c = dot(ro, ro) - r * r;
  float h = b * b - c;
  if (h < 0.0) return -1.0;
  return -b - sqrt(h);
}

float getPortraitFactor() {
  return smoothstep(0.96, 0.72, uResolution.x / max(uResolution.y, 1.0));
}

vec3 getSculptureCenter() {
  float heroFactor = clamp(1.0 - abs(uMorphShape - 0.0), 0.0, 1.0);
  float portrait = getPortraitFactor() * heroFactor;
  float cx = mix(uSculptureOffset.x, 0.0, portrait);
  float cy = mix(0.06, 2.78, portrait);
  float cz = uSculptureOffset.y - portrait * 2.90;
  return vec3(cx, cy, cz);
}

float map(vec3 worldPos) {
  vec3 center = getSculptureCenter();
  vec3 p = worldPos - center;

  p.xz *= rot2(uTime * (0.22 + uEasterOverdrive * 0.45) + uPointer.x * 0.52);
  p.yz *= rot2(0.32 + sin(uTime * 0.17) * 0.11 - uPointer.y * 0.36);

  float w0 = clamp(1.0 - abs(uMorphShape - 0.0), 0.0, 1.0);
  float w1 = clamp(1.0 - abs(uMorphShape - 1.0), 0.0, 1.0);
  float w2 = clamp(1.0 - abs(uMorphShape - 2.0), 0.0, 1.0);
  float w3 = clamp(1.0 - abs(uMorphShape - 3.0), 0.0, 1.0);
  float w4 = clamp(1.0 - abs(uMorphShape - 4.0), 0.0, 1.0);

  // Estado 0 (Hero): Escultura orgánica Lipschitz-1 en plata/cromo líquido (doble anillo fluido + gotas reactivas)
  float d0 = 10.0;
  if (w0 > 0.001) {
    vec3 q0 = p;
    q0.xy *= rot2(0.28 + sin(uTime * 0.22) * 0.09);
    float mainRing = sdTorus(q0, vec2(0.96, 0.25));

    vec3 q0b = p;
    q0b.xz *= rot2(0.62 - uTime * 0.16);
    q0b.xy *= rot2(-0.48 + cos(uTime * 0.19) * 0.08);
    float subRing = sdTorus(q0b, vec2(0.70, 0.16));

    vec3 dropA = p - vec3(sin(uTime * 0.64) * 0.92, cos(uTime * 0.52) * 0.56, sin(uTime * 0.40) * 0.42);
    vec3 dropB = p - vec3(cos(uTime * 0.56) * 0.76, sin(uTime * 0.72) * 0.68, cos(uTime * 0.46) * 0.48);
    vec3 cursorDrop = p - vec3(uPointer.x * 0.82, uPointer.y * 0.60, 0.34);

    float rings = sMin(mainRing, subRing, 0.34);
    float blobs = sMin(sdSphere(dropA, 0.32), sdSphere(dropB, 0.27), 0.42);
    blobs = sMin(blobs, sdSphere(cursorDrop, 0.24), 0.40);
    d0 = sMin(rings, blobs, 0.36);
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
    d1 = sMin(intertwined, coreOrb, 0.36) * 0.72;
  }

  // Estado 2 (Craft / About Stone): Orbe arquitectonico tallado por giroides
  float d2 = 10.0;
  if (w2 > 0.001) {
    float baseSphere = sdSphere(p, 1.22);
    float gyroid = abs(dot(sin(p * 2.75), cos(p.yzx * 2.75))) * 0.17;
    d2 = baseSphere + gyroid - 0.085;
  }

  // Estado 3 (Formación): Trilogía ascendente de anillos fluidos fundidos con núcleo orbital (izquierda)
  float d3 = 10.0;
  if (w3 > 0.001) {
    vec3 e1 = p - vec3(0.0, 0.38, 0.0);
    e1.xy *= rot2(0.30 + sin(uTime * 0.24) * 0.08);
    float topRing = sdTorus(e1, vec2(0.62, 0.12));

    vec3 e2 = p;
    e2.xy *= rot2(-0.22 + cos(uTime * 0.20) * 0.07);
    e2.xz *= rot2(uTime * 0.16);
    float midRing = sdTorus(e2, vec2(0.96, 0.155));

    vec3 e3 = p - vec3(0.0, -0.40, 0.0);
    e3.xy *= rot2(0.18 - sin(uTime * 0.22) * 0.06);
    float baseRing = sdTorus(e3, vec2(1.16, 0.135));

    float core = sdSphere(p - vec3(0.0, 0.06 + sin(uTime * 0.50) * 0.08, 0.0), 0.34);
    float rings = sMin(sMin(topRing, midRing, 0.26), baseRing, 0.26);
    d3 = sMin(rings, core, 0.30);
  }

  // Estado 4 (Contact Dusk): Orbe platino central con halo orbital inclinado
  float d4 = 10.0;
  if (w4 > 0.001) {
    float orb = sdSphere(p, 0.78);
    vec3 hp = p;
    hp.xy *= rot2(0.42);
    hp.yz *= rot2(0.32 + sin(uTime * 0.35) * 0.11);
    float halo = sdTorus(hp, vec2(1.36, 0.095));
    vec3 sat = p - vec3(cos(uTime * 0.88) * 1.32, sin(uTime * 0.88) * 0.32, sin(uTime * 0.88) * 0.94);
    d4 = sMin(min(orb, halo), sdSphere(sat, 0.18), 0.24);
  }

  float weightSum = max(w0 + w1 + w2 + w3 + w4, 0.001);
  float resultD = (d0 * w0 + d1 * w1 + d2 * w2 + d3 * w3 + d4 * w4) / weightSum;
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

vec3 chromeStudioEnv(vec3 ref) {
  // Estudio fotográfico de alto contraste para plata/cromo líquido sobre fondo blanco:
  // banderas negras de negative-fill + horizonte metálico curvo + softboxes cenitales y laterales
  float curve = 0.08 + 0.16 * sin(ref.x * 2.15 + ref.z * 0.85 + uTime * 0.14);
  float upperMask = smoothstep(curve - 0.16, curve + 0.18, ref.y);
  float deepFloor = smoothstep(-0.85, -0.05, ref.y);

  vec3 darkFlag = mix(vec3(0.014, 0.017, 0.024), vec3(0.068, 0.078, 0.095), deepFloor);
  vec3 brushedSilver = mix(vec3(0.34, 0.38, 0.44), vec3(0.86, 0.90, 0.95), smoothstep(0.05, 0.92, ref.y));
  vec3 env = mix(darkFlag, brushedSilver, upperMask);

  // Banda oscura escultórica de estudio que define el volumen cromado
  float negBand = exp(-pow((ref.y - (curve - 0.18)) * 4.4, 2.0));
  env *= mix(1.0, 0.24, negBand * 0.82);

  // Softboxes fotográficos nítidos (reflejo espejo en plata líquida)
  float keyBox = pow(clamp(dot(ref, normalize(vec3(0.28, 0.88, 0.38))), 0.0, 1.0), 11.0);
  float stripBox = pow(clamp(dot(ref, normalize(vec3(-0.76, 0.34, 0.55))), 0.0, 1.0), 15.0);
  float rimBounce = pow(clamp(dot(ref, normalize(vec3(0.74, -0.22, -0.62))), 0.0, 1.0), 7.0);

  env += vec3(2.35, 2.42, 2.52) * keyBox;
  env += vec3(1.55, 1.62, 1.72) * stripBox;
  env += mix(vec3(0.74, 0.80, 0.88), uCausticColor, 0.22) * rimBounce * 0.72;
  return env;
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
  vec3 paperBg = vec3(2.45, 2.45, 2.38);
  vec3 scCenter = getSculptureCenter();
  vec2 heroHaloDelta = uv - vec2(scCenter.x * 0.24, scCenter.y * 0.22);
  paperBg = mix(paperBg, vec3(2.06, 2.09, 2.12), exp(-dot(heroHaloDelta, heroHaloDelta) * 3.0) * 0.18);
  if (uEasterPulse > 0.001 && heroFactor > 0.05) {
    paperBg = mix(
      paperBg,
      vec3(1.35, 1.95, 1.78),
      exp(-abs(length(uv) - (1.0 - uEasterPulse) * 1.15) * 8.5) * uEasterPulse * 0.42
    );
  }
  float paperWeight = max(heroFactor, smoothstep(0.88, 0.95, uCoreColor.r));
  vec3 lightBg = mix(stoneBg, paperBg, paperWeight);
  // Curva perceptual unificada para que paper y stone transicionen al unísono con CSS obsidian (#07080A)
  float bgLightCurve = pow(clamp(uLightMode, 0.0, 1.0), 2.25);
  vec3 bgColor = mix(darkBg, lightBg, bgLightCurve);

  vec3 ro = vec3(uPointer.x * 0.28, uPointer.y * 0.18 - uScrollProgress * 0.15, 4.65);
  float heroPortrait = getPortraitFactor() * heroFactor;
  vec3 ta = vec3(scCenter.x * 0.22, mix(scCenter.y * 0.12, 0.0, heroPortrait), 0.0);
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = normalize(cross(uu, ww));
  vec3 rd = normalize(uv.x * uu + uv.y * vv + 1.68 * ww);

  vec3 col = bgColor;
  float hitAlpha = 0.0;

  vec3 sphereCenter = scCenter;
  float tBound = intersectBoundingSphere(ro - sphereCenter, rd, 3.45);

  if (tBound > -0.5) {
    float t = max(tBound - 0.02, 0.0);
    int stepsLimit = int(uMaxSteps + 0.5);
    bool hit = false;

    for (int i = 0; i < 84; i++) {
      if (i >= stepsLimit) break;
      vec3 pos = ro + rd * t;
      float d = map(pos);
      if (abs(d) < SURF_DIST) {
        hit = true;
        break;
      }
      // Paso ágil Lipschitz-seguro (0.82) para evitar agotamiento de pasos en siluetas rasantes
      t += d * 0.82;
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
      float eduWeight = clamp(1.0 - abs(uMorphShape - 3.0), 0.0, 1.0);
      vec3 metalDark = mix(uCoreColor * 0.25, env, 0.85) * iridTint * ao;
      metalDark += diffKey * uSheenColor * (0.05 + worksWeight * 0.02 + eduWeight * 0.03);
      metalDark += diffFill * uCoreColor * 0.14;
      metalDark += specKey * uSheenColor * (0.72 - heroWeight * 0.14 - worksWeight * 0.34 - eduWeight * 0.16);
      metalDark += specRim * uCausticColor * (0.48 + worksWeight * 0.12 + eduWeight * 0.18);
      metalDark = mix(metalDark, uCausticColor * 0.48 + uSheenColor * 0.22, fresnel * 0.54);

      if (uEasterOverdrive > 0.001) {
        vec3 prismCol = 0.5 + 0.5 * cos(vec3(0.0, 2.094, 4.188) + fresnel * 6.5 + dot(n, vec3(1.0, 0.7, 0.5)) * 2.2 + uTime * 1.15);
        metalDark = mix(metalDark, prismCol * (0.42 + 0.85 * fresnel) * ao + specKey * vec3(1.0) * 0.95, uEasterOverdrive * 0.78);
      }

      // Atenuacion obsidiana ahumada detras de Hero / Works / Education / Contact para contraste nitido en texto
      float portraitAtten = getPortraitFactor() * eduWeight * 0.42;
      float backdropAtten = mix(clamp(0.14 + uMorphShape * 0.11, 0.14, 0.46), 0.66, worksWeight);
      backdropAtten = mix(backdropAtten, 0.50, eduWeight) + portraitAtten;
      metalDark = mix(metalDark, bgColor, clamp(backdropAtten, 0.14, 0.82));

      // Escultura clara: en Servicios/Proceso/Sobre mí alabastro translúcido; en Hero plata/cromo líquido
      vec3 stoneAlabaster = mix(vec3(0.54, 0.53, 0.50), env, 0.62) * ao;
      stoneAlabaster += specKey * vec3(1.0) * 0.45;
      stoneAlabaster = mix(stoneAlabaster, uCausticColor * 0.35 + vec3(0.78), fresnel * 0.28);
      stoneAlabaster = mix(stoneAlabaster, lightBg, 0.54);

      // Hero Liquid Silver Chrome: reflejo metálico nítido con contorno grafito oscuro que recorta sobre blanco puro
      float ndv = max(dot(n, -rd), 0.0);
      vec3 chromeEnv = chromeStudioEnv(ref);
      float chromeFresnel = pow(1.0 - ndv, 3.2);
      vec3 chromeBase = chromeEnv * mix(0.26, 1.0, ao);
      chromeBase += diffKey * vec3(0.18, 0.20, 0.24) * ao;
      chromeBase += specKey * vec3(2.2, 2.26, 2.35) * 0.88;
      chromeBase += specRim * mix(vec3(0.82, 0.86, 0.92), uCausticColor, 0.22) * 0.52;

      // Contorno negative-fill en ángulos rasantes para que el borde plateado destaque nítidamente contra #FAFAF8
      float grazingVelvet = smoothstep(0.02, 0.34, ndv);
      vec3 chromeEdge = mix(vec3(0.028, 0.035, 0.048), vec3(0.16, 0.19, 0.24), clamp(diffKey, 0.0, 1.0));
      vec3 chromeHero = mix(chromeEdge, chromeBase, mix(0.28, 1.0, grazingVelvet));
      chromeHero = mix(chromeHero, mix(vec3(0.92, 0.95, 0.99), uCausticColor * 0.85, 0.18), chromeFresnel * 0.22 * smoothstep(0.08, 0.45, ref.y + 0.3));

      if (uEasterOverdrive > 0.001) {
        vec3 prismChrome = 0.5 + 0.5 * cos(vec3(0.0, 2.094, 4.188) + chromeFresnel * 5.8 + dot(n, vec3(0.9, 0.7, 0.5)) * 2.4 + uTime * 1.2);
        chromeHero = mix(chromeHero, prismChrome * (0.48 + 0.95 * chromeFresnel) * ao + specKey * vec3(1.8), uEasterOverdrive * 0.72);
      }

      vec3 metalLight = mix(stoneAlabaster, chromeHero, heroWeight);
      vec3 surfaceCol = mix(metalDark, metalLight, uLightMode);

      float wireMix = clamp(max(uInside, uEasterWireframe), 0.0, 1.0);
      if (wireMix > 0.001) {
        // Malla estructural calibrada en coordenadas locales de la escultura (fwidth antialias quirúrgico)
        vec3 localP = pos - scCenter;
        vec3 scaledP = localP * 3.85;
        vec3 grid = abs(fract(scaledP - 0.5) - 0.5) / max(fwidth(scaledP), vec3(0.004));
        float majorLine = 1.0 - clamp(min(min(grid.x, grid.y), grid.z) - 0.12, 0.0, 1.0);

        // Sub-retícula técnica fina en ángulos rasantes (profundidad CAD)
        vec3 subScaled = localP * 7.7;
        vec3 subGrid = abs(fract(subScaled - 0.5) - 0.5) / max(fwidth(subScaled), vec3(0.004));
        float minorLine = (1.0 - clamp(min(min(subGrid.x, subGrid.y), subGrid.z) - 0.02, 0.0, 1.0)) * 0.28;

        float wire = clamp(majorLine + minorLine, 0.0, 1.0);

        // Barrido luminoso sutil durante el tránsito 0 -> 1 (se apaga al asentarse)
        float transit = smoothstep(0.02, 0.25, wireMix) * (1.0 - smoothstep(0.75, 0.98, wireMix));
        float scanPos = mix(-1.45, 1.45, wireMix);
        float scanGlow = exp(-abs(localP.y - scanPos) * 7.5) * transit * 0.55;

        // Calibrado para rendir #05694E en claro y #8EDCB9 en oscuro tras ACES + gamma 2.2
        vec3 wireDarkCol = vec3(0.27, 0.84, 0.50);
        vec3 wireLightCol = vec3(0.005, 0.155, 0.088);
        vec3 wireCol = mix(wireDarkCol, wireLightCol, uLightMode);

        // En oscuro: cuerpo obsidiana profundo con malla verde salvia (#8EDCB9).
        // En claro: cuerpo alabastro translúcido con retícula fina esmeralda (#05694E) sin oscurecer el texto.
        vec3 dimmedDark = surfaceCol * 0.36;
        vec3 dimmedLight = mix(lightBg, surfaceCol, 0.38);
        vec3 dimmedBody = mix(dimmedDark, dimmedLight, uLightMode);
        float wireStrength = mix(0.86, 0.46, uLightMode);
        vec3 insideCol = mix(dimmedBody, wireCol, wire * wireStrength);
        insideCol += wireCol * (fresnel * 0.26 + scanGlow) * (1.0 - uLightMode * 0.65);

        surfaceCol = mix(surfaceCol, insideCol, wireMix);
      }

      // En modo claro no mezclamos con paperBg (2.45) para eliminar cualquier halo blanco en la silueta
      float edgeFade = smoothstep(0.0, 0.14, max(dot(n, -rd), 0.0));
      float darkSilhouetteMix = mix(mix(0.92, 1.0, edgeFade), 1.0, uLightMode);
      col = mix(bgColor, surfaceCol, darkSilhouetteMix);
      hitAlpha = mix(edgeFade, 1.0, 0.35);
      if (uAlphaMode > 0.5) {
        col = surfaceCol;
      }
    }
  }

  col = acesFilmic(col);
  col = pow(col, vec3(1.0 / 2.2));

  float grainAmp = mix(0.012, 0.005, uLightMode) * (1.0 - uAlphaMode);
  float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 120.0) - 0.5) * grainAmp;
  col = clamp(col + grain, 0.0, 1.0);

  if (uAlphaMode > 0.5) {
    fragColor = vec4(col, hitAlpha);
  } else {
    fragColor = vec4(col, 1.0);
  }
}
