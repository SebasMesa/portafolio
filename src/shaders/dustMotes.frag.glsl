uniform vec3 uCausticColor;
uniform vec3 uSunColor;
uniform vec3 uDuskGlowColor;

in float vBeamLuminance;
in float vZone;

out vec4 fragColor;

void main() {
  vec2 centered = gl_PointCoord - vec2(0.5);
  float r = length(centered);
  if (r > 0.5 || vBeamLuminance <= 0.02) discard;

  float halo = smoothstep(0.5, 0.06, r);
  float core = smoothstep(0.24, 0.0, r);
  vec3 tint = vZone > 1.5
    ? mix(uDuskGlowColor, uCausticColor, 0.45)
    : mix(uCausticColor, uSunColor, 0.35);

  float alpha = (halo * 0.38 + core * 0.45) * vBeamLuminance;
  fragColor = vec4(tint * alpha * 1.35, alpha);
}
