uniform float uTime;
uniform float uScrollEnergy;
uniform float uDuskFactor;
uniform float uDuskZoneX;
uniform vec2 uPointerBias;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uStoneColor;
uniform vec3 uGlazeBody;
uniform vec3 uCausticColor;
uniform vec3 uDuskGlowColor;
uniform float uIorWater;
uniform vec4 uRipples[6];

in vec2 vUv;
in vec3 vWorldPos;
in float vWaveHeight;

out vec4 fragColor;

float ggxWater(vec3 N, vec3 V, vec3 L, float roughness) {
  vec3 H = normalize(V + L);
  float NdotH = max(dot(N, H), 0.0);
  float a = roughness * roughness;
  float a2 = a * a;
  float d = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
  return a2 / max(3.14159265 * d * d, 0.0001);
}

vec3 linearToSrgb(vec3 c) {
  vec3 clamped = max(c, vec3(0.0));
  vec3 low = clamped * 12.92;
  vec3 high = 1.055 * pow(clamped, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), clamped));
}

void main() {
  // Normal analitica calculada por diferencias finitas del mismo campo de ondas h(x,t) + uRipples
  float eps = 0.025;
  float hX = sampleWaveField(vWorldPos.xz + vec2(eps, 0.0), uTime, uScrollEnergy, uRipples);
  float hZ = sampleWaveField(vWorldPos.xz + vec2(0.0, eps), uTime, uScrollEnergy, uRipples);
  vec3 N = normalize(vec3((vWaveHeight - hX) / eps, 1.0, (vWaveHeight - hZ) / eps));

  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunDir + vec3(uPointerBias.x * 0.14, uPointerBias.y * 0.09, 0.0));

  float f0 = pow((1.0 - uIorWater) / (1.0 + uIorWater), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(N, V), 0.0), 5.0);

  vec3 sunTint = mix(uSunColor, uSunColor * vec3(1.08, 0.74, 0.48), uDuskFactor * 0.85);
  float spec = ggxWater(N, V, L, 0.032) * 0.28;
  vec3 skyReflect = mix(uStoneColor, uCausticColor, 0.22) * fresnel * mix(1.0, 0.45, uDuskFactor);
  vec3 bodyScatter = mix(uGlazeBody, uCausticColor, 0.45) * 0.22 * mix(1.0, 0.52, uDuskFactor);

  // Reflejo ascendente de la luminaria mineral sumergida en Estancia IV
  float patinilloMask = smoothstep(uDuskZoneX - 1.2, uDuskZoneX + 1.4, vWorldPos.x);
  vec3 duskSubGlow = uDuskGlowColor * (uDuskFactor * patinilloMask * 0.48);

  // Menisco sutil en los bordes del plano de agua donde contacta el muro/bordillo
  float edgeX = min(vUv.x, 1.0 - vUv.x);
  float edgeY = min(vUv.y, 1.0 - vUv.y);
  float shoreDist = min(edgeX, edgeY);
  float meniscusHighlight = (1.0 - smoothstep(0.0, 0.025, shoreDist)) * 0.14;

  vec3 color = bodyScatter + skyReflect + duskSubGlow + sunTint * spec + vec3(meniscusHighlight) * uStoneColor;
  float alpha = clamp(0.16 + fresnel * 0.56 + spec * 0.35 + meniscusHighlight, 0.16, 0.88);

  fragColor = vec4(linearToSrgb(color), alpha);
}
