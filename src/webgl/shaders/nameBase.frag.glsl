#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uBaseTex;
uniform vec2 uResolution;
uniform float uTime;
uniform float uOverdrive;
uniform float uLensRadius;
uniform vec2 uLightPos;
uniform vec3 uTrail[16];

out vec4 fragColor;

void main() {
  vec2 posPx = vUv * uResolution;
  vec2 refractVec = vec2(0.0);
  float wakeEnergy = 0.0;

  for (int i = 0; i < 16; i += 1) {
    float strength = uTrail[i].z;
    if (strength <= 0.002) continue;

    vec2 delta = posPx - uTrail[i].xy;
    float d = length(delta);
    if (d > uLensRadius * 1.45) continue;

    float normD = d / max(uLensRadius, 1.0);
    float dome = exp(-normD * normD * 2.15) * strength;
    float ripple = 1.0 + sin(d * 0.13 - uTime * 7.2) * 0.22 * strength;
    vec2 dir = delta / max(d, 1.0);

    // Lente óptica líquida: desplaza suavemente el trazo bajo el puntero
    refractVec += dir * dome * smoothstep(0.0, 0.35, normD) * ripple;
    wakeEnergy = max(wakeEnergy, dome);
  }

  float refractMag = length(refractVec);
  if (refractMag > 1.35) {
    refractVec = (refractVec / refractMag) * 1.35;
  }

  float lensStrengthPx = uLensRadius * 0.15;
  vec2 uvShift = (refractVec * lensStrengthPx) / max(uResolution, vec2(1.0));
  vec2 baseUv = clamp(vUv - uvShift, vec2(0.001), vec2(0.999));

  // Dispersión cromática prismática para tinta sobre papel blanco (#FAFAF8)
  vec2 prismOffset = (refractVec * (4.4 + uOverdrive * 4.2)) / max(uResolution, vec2(1.0));
  vec2 uvR = clamp(baseUv + prismOffset, vec2(0.001), vec2(0.999));
  vec2 uvB = clamp(baseUv - prismOffset, vec2(0.001), vec2(0.999));

  float aR = texture(uBaseTex, uvR).a;
  float aG = texture(uBaseTex, baseUv).a;
  float aB = texture(uBaseTex, uvB).a;

  float outAlpha = clamp(max(aG, max(aR, aB) * 0.92), 0.0, 1.0);
  if (outAlpha <= 0.003) {
    discard;
  }

  // Tinta carbón de alta densidad sobre portada blanca (#0A0C10 -> #1D222C)
  float verticalShade = smoothstep(0.0, 1.0, 1.0 - vUv.y);
  vec3 obsidianInk = mix(vec3(0.032, 0.038, 0.052), vec3(0.115, 0.132, 0.165), verticalShade);

  // Reflejo especular metálico suave al mover el puntero
  vec2 toLight = vUv - uLightPos;
  float lightBand = exp(-dot(toLight * vec2(1.15, 2.1), toLight * vec2(1.15, 2.1)) * 4.8);
  vec3 sheenCol = mix(obsidianInk, vec3(0.04, 0.36, 0.27), lightBand * 0.38);
  sheenCol += vec3(0.14, 0.18, 0.22) * lightBand * 0.28;

  // Halo prismático sutil en bordes refractados (cobre cálido / esmeralda profundo)
  float fringeWarm = clamp((aR - aG) * 2.2, 0.0, 1.0);
  float fringeCool = clamp((aB - aG) * 2.2, 0.0, 1.0);
  vec3 col = sheenCol;
  col = mix(col, vec3(0.76, 0.32, 0.18), fringeWarm * 0.72);
  col = mix(col, vec3(0.02, 0.48, 0.36), fringeCool * 0.78);

  float causticRim = smoothstep(0.08, 0.48, wakeEnergy) * (1.0 - smoothstep(0.48, 0.96, wakeEnergy));
  col = mix(col, vec3(0.03, 0.42, 0.31), causticRim * 0.45);

  if (uOverdrive > 0.01) {
    vec3 jewel = 0.35 + 0.35 * cos(vec3(0.0, 2.094, 4.188) + vUv.x * 4.5 + uTime * 1.4);
    col = mix(col, jewel, clamp(uOverdrive * 0.72, 0.0, 1.0));
  }

  fragColor = vec4(col * outAlpha, outAlpha);
}
