uniform float uTime;
uniform float uDuskFactor;
uniform float uHdrOutput;
uniform float uBeamColumns;
uniform float uBeamIntensity;
uniform float uDuskOnly;
uniform vec3 uGlazeBody;
uniform vec3 uCausticColor;
uniform vec3 uSunColor;
uniform vec3 uDuskGlowColor;

in vec2 vUv;
in vec3 vWorldPos;
in vec3 vWorldNormal;

out vec4 fragColor;

void main() {
  vec3 N = normalize(vWorldNormal);
  vec3 V = normalize(cameraPosition - vWorldPos);

  // Atenuacion Fresnel suave en bordes laterales para evitar planos duros
  float viewFacing = pow(abs(dot(N, V)), 1.45);
  float sideFade = sin(clamp(vUv.x, 0.0, 1.0) * 3.14159265);
  sideFade = pow(max(sideFade, 0.0), 1.35);

  // Desvanecimiento longitudinal desde la fuente hacia el suelo/agua
  float entryFade = smoothstep(0.0, 0.14, vUv.y);
  float tailFade = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.75);

  // Estrias suaves filtradas por los bastidores de la celosia
  float colWave = 0.58 + 0.42 * pow(abs(sin(vUv.x * 3.14159265 * max(uBeamColumns, 2.0))), 1.6);
  float drift = 0.92 + 0.08 * sin(vUv.x * 11.0 + uTime * 0.25);

  float regimeMask = mix(1.0 - uDuskFactor * 0.78, uDuskFactor, uDuskOnly);
  vec3 shaftTint = mix(
    mix(uGlazeBody, uCausticColor, 0.65),
    mix(uDuskGlowColor, uCausticColor, 0.45),
    uDuskOnly
  );
  shaftTint = mix(shaftTint, uSunColor, 0.16);

  float alpha = viewFacing * sideFade * entryFade * tailFade * colWave * drift * uBeamIntensity * regimeMask;
  alpha = clamp(alpha, 0.0, 0.34);

  vec3 color = shaftTint * (alpha * mix(1.0, 1.25, uHdrOutput));
  fragColor = vec4(color, alpha);
}
