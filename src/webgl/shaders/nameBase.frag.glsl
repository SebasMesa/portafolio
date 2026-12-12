#version 300 es
precision highp float;

in vec2 vUv;

uniform sampler2D uBaseTex;
uniform vec2 uResolution;
uniform float uTime;
uniform float uOverdrive;
uniform float uHoleRadius;
uniform vec3 uTrail[16];

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec4 tex = texture(uBaseTex, vUv);
  if (tex.a <= 0.002) {
    discard;
  }

  vec2 posPx = vUv * uResolution;
  float maxField = 0.0;

  for (int i = 0; i < 16; i += 1) {
    float strength = uTrail[i].z;
    if (strength <= 0.002) continue;
    float d = length(posPx - uTrail[i].xy);
    float falloff = 1.0 - smoothstep(uHoleRadius * 0.22, uHoleRadius, d);
    maxField = max(maxField, falloff * strength);
  }

  float grain = (hash21(floor(posPx * 0.5) + fract(uTime) * 19.0) - 0.5) * 0.24;
  float carve = maxField > 0.01 ? smoothstep(0.16, 0.72, maxField + grain * maxField) : 0.0;
  float outAlpha = clamp(tex.a * (1.0 - carve), 0.0, 1.0);

  if (outAlpha <= 0.002) {
    discard;
  }

  float verticalShade = smoothstep(0.0, 1.0, 1.0 - vUv.y);
  vec3 silver = mix(vec3(0.84, 0.87, 0.92), vec3(0.99, 0.99, 0.98), verticalShade);

  if (uOverdrive > 0.01) {
    vec3 prism = 0.5 + 0.5 * cos(vec3(0.0, 2.094, 4.188) + vUv.x * 4.0 + uTime * 1.3);
    silver = mix(silver, mix(silver, prism, 0.42), clamp(uOverdrive, 0.0, 1.0));
  }

  float rimBand = smoothstep(0.04, 0.36, carve) * (1.0 - smoothstep(0.36, 0.88, carve));
  vec3 col = mix(silver, vec3(0.31, 1.0, 0.69), rimBand * 0.75);

  fragColor = vec4(col * outAlpha, outAlpha);
}
