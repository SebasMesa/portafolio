uniform float uTime;
uniform float uScrollEnergy;
uniform float uDuskFactor;
uniform float uDuskZoneX;
uniform float uThresholdEndX;
uniform float uCampusCenterX;
uniform float uHdrOutput;
uniform vec2 uPointerBias;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uWaterObsidian;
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

vec3 acesToneMapApprox(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

vec3 linearToSrgb(vec3 c) {
  vec3 clamped = max(c, vec3(0.0));
  vec3 low = clamped * 12.92;
  vec3 high = 1.055 * pow(clamped, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), clamped));
}

// Proyeccion de zonas donde el haz solar coloreado alcanza el espejo de agua oscura
float sampleSunShaftFootprint(vec3 worldPos) {
  // Haz Estancia I (celosia lateral/cenital en el umbral)
  float thresholdBeamX = 1.0 - smoothstep(0.0, 2.35, abs(worldPos.x - 0.65));
  float thresholdBeamZ = 1.0 - smoothstep(0.0, 2.15, abs(worldPos.z - 0.15));
  float thresholdFootprint = thresholdBeamX * thresholdBeamZ;

  // Haz Estancia II (tragaluz sobre Campus)
  float campusBeamX = 1.0 - smoothstep(0.0, 2.6, abs(worldPos.x - uCampusCenterX));
  float campusBeamZ = 1.0 - smoothstep(0.0, 2.25, abs(worldPos.z - 0.35));
  float campusFootprint = campusBeamX * campusBeamZ;

  return clamp(max(thresholdFootprint, campusFootprint * 0.92), 0.0, 1.0);
}

// Causticas cromaticas proyectadas unicamente en las manchas de luz filtrada
float sampleLocalizedCaustics(vec3 worldPos, float t, float scrollEnergy, float shaftMask) {
  if (shaftMask <= 0.01) return 0.0;
  float hWave = sampleWaveField(worldPos.xz, t, scrollEnergy, uRipples);
  vec2 flow = worldPos.xz * 2.15 + vec2(t * 0.11, -t * 0.08) + hWave * 8.0;
  vec2 w1 = voronoiF1F2(flow, 0.88);
  float ridge = 1.0 - smoothstep(0.015, 0.125, w1.y);
#ifdef TIER_HIGH
  vec2 flow2 = worldPos.xz * 3.05 + vec2(-t * 0.13, t * 0.09) + vec2(3.1, 1.7) - hWave * 6.0;
  vec2 w2 = voronoiF1F2(flow2, 0.88);
  float ridge2 = 1.0 - smoothstep(0.02, 0.13, w2.y);
  float net = ridge * 0.56 + ridge2 * 0.54;
#else
  float net = ridge * 0.92;
#endif
  return clamp(net * shaftMask * (0.95 + scrollEnergy * 0.15), 0.0, 1.4);
}

void main() {
  float eps = 0.028;
  float hX = sampleWaveField(vWorldPos.xz + vec2(eps, 0.0), uTime, uScrollEnergy, uRipples) * 0.55;
  float hZ = sampleWaveField(vWorldPos.xz + vec2(0.0, eps), uTime, uScrollEnergy, uRipples) * 0.55;
  vec3 N = normalize(vec3((vWaveHeight - hX) / eps, 1.0, (vWaveHeight - hZ) / eps));

  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunDir + vec3(uPointerBias.x * 0.14, uPointerBias.y * 0.09, 0.0));
  vec3 R = reflect(-V, N);

  float f0 = pow((1.0 - uIorWater) / (1.0 + uIorWater), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  float mirrorFresnel = clamp(fresnel * 1.65 + 0.04, 0.04, 0.88);

  // Reflejo arquitectonico de los bloques translucidos, tragaluces y pilares en el espejo obsidiana
  float wallReflBand = smoothstep(0.05, 0.42, R.y) * (1.0 - smoothstep(0.45, 0.92, R.y));
  float northScreenRefl = smoothstep(-0.85, -0.15, R.z) * wallReflBand;
  float gridCells = smoothstep(0.18, 0.35, abs(sin((vWorldPos.x + R.x * 2.5) * 2.8)))
    * smoothstep(0.12, 0.28, abs(sin((R.y * 4.5) * 3.14159)));

  float shaftMask = sampleSunShaftFootprint(vWorldPos);
  float latticeShaftStrip = smoothstep(0.20, 0.65, abs(sin(vWorldPos.x * 2.4 + vWorldPos.z * 1.1)));
  float coloredBeam = shaftMask * (0.38 + 0.62 * latticeShaftStrip) * mix(1.0, 0.28, uDuskFactor);

  vec3 reflectedGlow = mix(uGlazeBody, uCausticColor, 0.48)
    * (northScreenRefl * (0.28 + 0.72 * gridCells) * mirrorFresnel * mix(0.85, 0.25, uDuskFactor));

  // Reflejo de la mancha de luz proyectada y caustica localizada
  float caustics = sampleLocalizedCaustics(vWorldPos, uTime, uScrollEnergy, shaftMask);
  vec3 projectedColorSpot = mix(uGlazeBody, uCausticColor, 0.58) * (coloredBeam * 0.28)
    + uCausticColor * (caustics * 0.44 * mix(1.0, 0.3, uDuskFactor));

  // Reflejo ascendente de los bloques vitreos sumergidos en Patio del Ocaso (Estancia IV)
  float patinilloMask = smoothstep(uDuskZoneX - 1.0, uDuskZoneX + 1.4, vWorldPos.x);
  float duskSubRefl = uDuskFactor * patinilloMask * (0.42 + 0.58 * mirrorFresnel);
  vec3 duskGlow = mix(uDuskGlowColor, uCausticColor, 0.32) * (duskSubRefl * 0.62);

  // Especular nitido del sol / haces en ondas del cursor
  float spec = ggxWater(N, V, L, 0.026) * (0.14 + coloredBeam * 0.35);
  vec3 specLight = mix(uSunColor, uCausticColor, 0.35) * spec * mix(0.65, 0.2, uDuskFactor);

  // Menisco sutil en el borde donde el espejo toca la piedra
  float edgeZ = min(vUv.y, 1.0 - vUv.y);
  float shoreLine = 1.0 - smoothstep(0.0, 0.018, edgeZ);
  vec3 shoreGlow = mix(uGlazeBody, uCausticColor, 0.3) * (shoreLine * 0.09);

  vec3 hdrColor = uWaterObsidian * (0.72 + 0.28 * (1.0 - mirrorFresnel))
    + reflectedGlow
    + projectedColorSpot
    + duskGlow
    + specLight
    + shoreGlow;

  float alpha = clamp(0.84 + mirrorFresnel * 0.14, 0.82, 0.98);

  if (uHdrOutput > 0.5) {
    fragColor = vec4(hdrColor, alpha);
  } else {
    fragColor = vec4(linearToSrgb(acesToneMapApprox(hdrColor)), alpha);
  }
}
