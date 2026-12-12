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

    // Lente óptica líquida: curva el campo de normales desde el borde del cursor
    refractVec += dir * dome * smoothstep(0.0, 0.35, normD) * ripple;
    wakeEnergy = max(wakeEnergy, dome);
  }

  // Limita la refracción para mantener siempre la tipografía escultórica y legible
  float refractMag = length(refractVec);
  if (refractMag > 1.35) {
    refractVec = (refractVec / refractMag) * 1.35;
  }

  float lensStrengthPx = uLensRadius * 0.16;
  vec2 uvShift = (refractVec * lensStrengthPx) / max(uResolution, vec2(1.0));
  vec2 baseUv = clamp(vUv - uvShift, vec2(0.001), vec2(0.999));

  // Dispersión cromática prismática (separación sutil R / G / B sobre la estela)
  vec2 prismOffset = (refractVec * (4.6 + uOverdrive * 4.5)) / max(uResolution, vec2(1.0));
  vec2 uvR = clamp(baseUv + prismOffset, vec2(0.001), vec2(0.999));
  vec2 uvB = clamp(baseUv - prismOffset, vec2(0.001), vec2(0.999));

  float aR = texture(uBaseTex, uvR).a;
  float aG = texture(uBaseTex, baseUv).a;
  float aB = texture(uBaseTex, uvB).a;

  float outAlpha = clamp(max(aG, max(aR, aB) * 0.94), 0.0, 1.0);
  if (outAlpha <= 0.003) {
    discard;
  }

  // Acabado en platino cepillado con luz direccional viva según la posición del cursor
  float verticalShade = smoothstep(0.0, 1.0, 1.0 - vUv.y);
  vec3 platinum = mix(vec3(0.81, 0.84, 0.89), vec3(0.99, 0.99, 0.97), verticalShade);

  // Reflejo especular suave que recorre los trazos al mover el ratón
  vec2 toLight = vUv - uLightPos;
  float lightBand = exp(-dot(toLight * vec2(1.2, 2.2), toLight * vec2(1.2, 2.2)) * 5.2);
  vec3 sheenCol = mix(platinum, vec3(1.0, 1.0, 0.99), lightBand * 0.42);
  sheenCol += vec3(0.31, 1.0, 0.69) * lightBand * 0.07;

  // Coloración prismática real en los bordes refractados de la estela
  vec3 chromatic = vec3(
    sheenCol.r * mix(1.0, 1.14, clamp((aR - aG) * 2.2, 0.0, 1.0)),
    sheenCol.g * mix(1.0, 1.08, wakeEnergy * 0.65),
    sheenCol.b * mix(1.0, 1.18, clamp((aB - aG) * 2.2, 0.0, 1.0))
  );

  // Caústica sutil tipo vidrio en el contorno de la onda líquida
  float causticRim = smoothstep(0.08, 0.48, wakeEnergy) * (1.0 - smoothstep(0.48, 0.96, wakeEnergy));
  vec3 col = mix(chromatic, vec3(0.68, 1.0, 0.87), causticRim * 0.34);

  if (uOverdrive > 0.01) {
    vec3 prism = 0.5 + 0.5 * cos(vec3(0.0, 2.094, 4.188) + vUv.x * 4.5 + uTime * 1.4);
    col = mix(col, mix(col, prism, 0.48), clamp(uOverdrive, 0.0, 1.0));
  }

  fragColor = vec4(col * outAlpha, outAlpha);
}
