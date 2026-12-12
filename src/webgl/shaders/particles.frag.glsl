#version 300 es
precision highp float;

in float vAlpha;
in float vEnergy;
in float vShade;

uniform float uTime;
uniform float uOverdrive;

out vec4 fragColor;

void main() {
  if (vAlpha <= 0.005) discard;

  float r = length(gl_PointCoord - vec2(0.5));
  if (r > 0.5) discard;

  float disc = 1.0 - smoothstep(0.24, 0.50, r);
  vec3 baseCol = mix(vec3(0.84, 0.87, 0.92), vec3(0.99, 0.99, 0.98), clamp(vShade, 0.0, 1.0));
  vec3 sparkCol = vec3(0.31, 1.0, 0.69);

  if (uOverdrive > 0.01) {
    vec3 prism = 0.5 + 0.5 * cos(vec3(0.0, 2.094, 4.188) + vShade * 4.5 + uTime * 1.4);
    sparkCol = mix(sparkCol, prism, clamp(uOverdrive, 0.0, 1.0));
  }

  float energyMix = clamp(vEnergy * 0.78, 0.0, 1.0);
  vec3 col = mix(baseCol, sparkCol, energyMix);
  float alpha = clamp(disc * vAlpha, 0.0, 1.0);

  fragColor = vec4(col * alpha, alpha);
}
