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

  float disc = 1.0 - smoothstep(0.18, 0.50, r);
  vec3 graphite = mix(vec3(0.04, 0.05, 0.07), vec3(0.16, 0.19, 0.24), clamp(vShade, 0.0, 1.0));
  vec3 emeraldInk = vec3(0.02, 0.44, 0.33);

  if (uOverdrive > 0.01) {
    vec3 jewel = 0.35 + 0.35 * cos(vec3(0.0, 2.094, 4.188) + vShade * 4.5 + uTime * 1.4);
    emeraldInk = mix(emeraldInk, jewel, clamp(uOverdrive, 0.0, 1.0));
  }

  float energyMix = clamp(vEnergy * 0.75, 0.0, 1.0);
  vec3 col = mix(graphite, emeraldInk, energyMix);
  float alpha = clamp(disc * vAlpha * 0.85, 0.0, 1.0);

  fragColor = vec4(col * alpha, alpha);
}
