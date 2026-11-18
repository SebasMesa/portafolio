uniform float uTime;
uniform float uDuskFactor;
uniform float uUpwardGlow;
uniform float uHdrOutput;
uniform vec2 uPointerBias;
uniform vec3 uBlockHalfSize;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uGlazeAbsorption;
uniform vec3 uGlazeBody;
uniform vec3 uCausticColor;
uniform vec3 uDuskGlowColor;
uniform vec3 uBasaltColor;
uniform float uIorGlaze;
uniform float uGlazeThickness;
uniform float uAbsorptionDensity;
uniform float uGlazeRoughness;

in vec3 vLocalPos;
in vec3 vWorldPos;
in vec3 vWorldNormal;
in vec3 vWorldTangent;
in vec3 vWorldBitangent;
in vec4 vBlockSeed;

out vec4 fragColor;

float ggxGlass(vec3 N, vec3 V, vec3 L, float roughness) {
  vec3 H = normalize(V + L);
  float NdotH = max(dot(N, H), 0.0);
  float NdotV = max(dot(N, V), 0.001);
  float NdotL = max(dot(N, L), 0.001);
  float a = max(roughness * roughness, 0.002);
  float a2 = a * a;
  float denom = (NdotH * NdotH) * (a2 - 1.0) + 1.0;
  float D = a2 / (3.14159265 * denom * denom);
  float k = (roughness + 1.0);
  k = (k * k) * 0.125;
  float Gv = NdotV / (NdotV * (1.0 - k) + k);
  float Gl = NdotL / (NdotL * (1.0 - k) + k);
  return (D * Gv * Gl) / (4.0 * NdotV * NdotL);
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

void main() {
  vec3 Ngeom = normalize(vWorldNormal);
  vec3 T = normalize(vWorldTangent);
  vec3 B = normalize(vWorldBitangent);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 L = normalize(uSunDir + vec3(uPointerBias.x * 0.10, uPointerBias.y * 0.07, 0.0));

  vec3 safeHalf = max(uBlockHalfSize, vec3(0.01));
  vec3 normCoord = clamp(vLocalPos / safeHalf, vec3(-1.0), vec3(1.0));
  float radialEdge = clamp(length(normCoord.xy * vec2(0.86, 0.86)), 0.0, 1.25);
  float boxEdge = max(abs(normCoord.x), abs(normCoord.y));
  float bevelMask = smoothstep(0.68, 0.98, boxEdge);

  float blockHash = vBlockSeed.x;
  float thermalVar = vBlockSeed.y;
  float glowWeight = vBlockSeed.z;

  // Ondulacion artesanal interna de vidrio colado
#ifdef ENABLE_FBM
  float slumpU = valueNoise2D(normCoord.xy * 2.6 + vec2(blockHash * 11.3, 1.7)) - 0.5;
  float slumpV = valueNoise2D(normCoord.xy * 2.6 + vec2(4.9, blockHash * 9.7)) - 0.5;
  vec2 ripplePerturb = vec2(slumpU, slumpV) * 0.085;
#else
  vec2 ripplePerturb = vec2(sin(normCoord.x * 4.0 + blockHash * 6.0), cos(normCoord.y * 4.0)) * 0.035;
#endif
  vec3 N = normalize(Ngeom + T * ripplePerturb.x + B * ripplePerturb.y);

  // Rayo refractado en espacio tangente para paralaje interno de micro-burbujas
  vec3 Vt = vec3(dot(V, T), dot(V, B), max(abs(dot(V, N)), 0.28));
  vec2 innerUv = normCoord.xy * 2.4 + (Vt.xy / Vt.z) * (uGlazeThickness * 4.2);

#ifdef ENABLE_FBM
  float moltenVeins = fbm2(innerUv * 1.45 + vec2(blockHash * 7.1, blockHash * 3.7));
  vec2 bubbleCell = voronoiF1F2(innerUv * 3.1 + vec2(blockHash * 13.7, 2.3), 0.85);
  float microBubble = smoothstep(0.18, 0.03, bubbleCell.x) * (0.45 + 0.55 * hash12(floor(innerUv * 3.1)));
  vec2 bubbleCell2 = voronoiF1F2(innerUv * 5.2 - (Vt.xy / Vt.z) * 0.14 + vec2(5.1, blockHash * 8.3), 0.90);
  float fineBubble = smoothstep(0.13, 0.015, bubbleCell2.x) * 0.55;
  float internalStructure = moltenVeins * 0.35 + (microBubble + fineBubble) * 0.65;
#else
  float moltenVeins = valueNoise2D(innerUv * 1.6 + blockHash * 5.0);
  float internalStructure = moltenVeins * 0.30;
#endif

  // Absorcion Beer-Lambert por espesor del bloque: nucleo vitreo saturado -> bisel denso
  float NdotV = max(abs(dot(N, V)), 0.24);
  float opticalThickness = (0.36 + pow(radialEdge, 1.55) * 1.45 + bevelMask * 1.05) * (0.88 + thermalVar * 0.24);
  float opticalPath = opticalThickness / NdotV;
  vec3 sigma = (vec3(1.0) - uGlazeBody) * (uAbsorptionDensity * 0.78);
  vec3 beerTrans = exp(-sigma * opticalPath);

  // Transmision subsuperficial direccional desde el sol detras de la celosia/tragaluz
  float backDot = max(dot(-L, Ngeom), 0.0);
  vec3 forwardH = normalize(-L + N * 0.38);
  float forwardScatter = pow(max(dot(V, forwardH), 0.0), 3.0);
  float sunTransmission = (0.28 + 0.48 * backDot + forwardScatter * 0.85) * mix(1.0, 0.26, uDuskFactor);

  // Luminaria mineral ascendente en el Patio del Ocaso (Estancia IV)
  float upScatter = pow(max(dot(V, normalize(vec3(0.0, 1.0, 0.0) + N * 0.32)), 0.0), 1.8);
  float duskLuminance = uUpwardGlow * uDuskFactor * (0.58 + upScatter * 1.15);

  vec3 glassCoreColor = mix(uGlazeBody, uCausticColor, 0.34 + internalStructure * 0.38);
  vec3 deepEdgeColor = uGlazeAbsorption * (0.62 + 0.38 * (1.0 - bevelMask));

  // Radiancia HDR calibrada: nucleo saturado ~1.05-1.28 (cruza 0.88 sin lavar a blanco)
  float coreMask = (1.0 - smoothstep(0.28, 0.94, radialEdge)) * (1.0 - bevelMask * 0.78);
  vec3 transmittedRadiance = mix(deepEdgeColor, glassCoreColor * beerTrans, 0.92)
    * (sunTransmission * (0.96 + glowWeight * 0.38) + duskLuminance * 1.45);

  // Refuerzo de burbujas internas iluminadas sin sobreexposicion blanca
  transmittedRadiance += uCausticColor * (internalStructure * coreMask * (sunTransmission * 0.32 + duskLuminance * 0.46));
  transmittedRadiance += uSunColor * (coreMask * pow(max(forwardScatter, duskLuminance * 0.45), 2.2) * 0.14);

  // Penumbra frontal y rebote ambiental minimo de piedra volcanica
  float frontAmbient = 0.035 + 0.045 * max(dot(N, vec3(0.0, 1.0, 0.0)), 0.0);
  vec3 baseBody = mix(deepEdgeColor, uBasaltColor, 0.25) * frontAmbient + transmittedRadiance;

  // Fresnel de Schlick (IOR 1.54) + especular GGX en los biseles
  float f0 = pow((1.0 - uIorGlaze) / (1.0 + uIorGlaze), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  float roughness = mix(uGlazeRoughness, uGlazeRoughness * 1.85, bevelMask);
  float spec = ggxGlass(N, V, L, roughness);
  vec3 specular = uSunColor * spec * mix(0.28, 1.0, fresnel) * (0.35 + bevelMask * 0.65) * mix(0.55, 0.22, uDuskFactor);
  vec3 fresnelRim = mix(uGlazeBody, uCausticColor, 0.35) * fresnel * (0.28 + bevelMask * 0.45);

  vec3 hdrColor = baseBody + specular + fresnelRim;

  if (uHdrOutput > 0.5) {
    fragColor = vec4(hdrColor, 1.0);
  } else {
    fragColor = vec4(linearToSrgb(acesToneMapApprox(hdrColor)), 1.0);
  }
}
