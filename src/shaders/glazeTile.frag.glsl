uniform float uTime;
uniform float uWaterLevel;
uniform float uCeramicToStoneFactor; // 0.0 = azulejo vitreo, 1.0 = piedra caliza mate
uniform vec2 uStoneTransitionRange;   // (xStart, xEnd) transicion continua en Estancia III
uniform float uDuskFactor;            // 0.0 = mediodia/tarde rasante, 1.0 = ocaso Estancia IV (9 deg)
uniform float uDuskZoneX;             // Coordenada X inicio del patinillo al ocaso
uniform float uEastWallX;             // Coordenada X cierre oriental del pabellon
uniform float uScrollEnergy;          // Energia de desplazamiento [0, 1]
uniform vec2 uPointerBias;
uniform vec3 uSunDir;
uniform vec3 uSunColor;
uniform vec3 uStoneColor;
uniform vec3 uMortarColor;
uniform vec3 uGlazeAbsorption;
uniform vec3 uGlazeBody;
uniform vec3 uBiscuitWarmth;
uniform vec3 uCausticColor;
uniform vec3 uDuskGlowColor;
uniform float uIorGlaze;
uniform float uGlazeThickness;
uniform float uAbsorptionDensity;
uniform float uGlazeRoughness;
uniform float uStoneRoughness;
uniform float uMortarRoughness;
uniform float uTileEdgePool;
uniform vec4 uRipples[6];

in vec2 vUv;
in vec2 vTileUv;
in vec3 vWorldPos;
in vec3 vWorldNormal;
in vec3 vWorldTangent;
in vec3 vWorldBitangent;

out vec4 fragColor;

// SDF de baldosa cuadrada dentro de celda [-0.5, 0.5]^2 (junta 3.5 %)
float tileEdgeDistance(vec2 cellUv, float halfSize, float cornerRadius) {
  vec2 q = abs(cellUv) - vec2(halfSize - cornerRadius);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - cornerRadius;
}

float ggxSpecular(vec3 N, vec3 V, vec3 L, float roughness) {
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

// Bandas suaves de luz solar atravesando celosia arquitectonica superior
float sampleSunLouverMask(vec3 worldPos, vec3 sunDir, float t) {
  float shadowShift = worldPos.y / max(sunDir.y, 0.22);
  vec2 proj = worldPos.xz - sunDir.xz * shadowShift;
  float coord = dot(proj, normalize(vec2(0.76, 0.65))) * 1.38 + t * 0.02;
  float primaryBar = smoothstep(-0.28, 0.44, sin(coord * 3.14159265));
  float crossCoord = dot(proj, normalize(vec2(-0.55, 0.84))) * 0.56;
  float crossBar = smoothstep(-0.75, 0.18, sin(crossCoord * 3.14159265));
  return mix(0.42, 1.0, primaryBar * mix(0.76, 1.0, crossBar));
}

// Causticas solares liquidas (Voronoi curvado por flujo + interferencia de ondas)
float sampleWaterCaustics(vec3 worldPos, vec3 sunDir, float t, float scrollEnergy) {
  float depth = max(uWaterLevel - worldPos.y, 0.0);
  if (depth <= 0.0) return 0.0;

  vec2 refractedXZ = worldPos.xz - sunDir.xz * (depth * 0.65);
  float hWave = sampleWaveField(refractedXZ, t, scrollEnergy, uRipples);

  vec2 flowA = refractedXZ * 2.05 + vec2(t * 0.14, -t * 0.10) + hWave * 5.0;
  flowA += 0.28 * vec2(sin(flowA.y * 1.9 + t * 0.85), cos(flowA.x * 1.9 - t * 0.75));
  vec2 w1 = voronoiF1F2(flowA, 0.90);
  float ridge1 = 1.0 - smoothstep(0.015, 0.14, w1.y);

#ifdef TIER_HIGH
  vec2 flowB = refractedXZ * 2.85 + vec2(-t * 0.16, t * 0.12) + vec2(4.2, 2.7) - hWave * 4.0;
  flowB += 0.25 * vec2(cos(flowB.y * 2.1 - t * 0.7), sin(flowB.x * 2.1 + t * 0.8));
  vec2 w2 = voronoiF1F2(flowB, 0.90);
  float ridge2 = 1.0 - smoothstep(0.018, 0.155, w2.y);
  float causticField = (ridge1 * 0.56 + ridge2 * 0.54) + max(hWave, 0.0) * 16.0;
#else
  float causticField = ridge1 * 0.92 + max(hWave, 0.0) * 12.0;
#endif

  float depthFade = smoothstep(0.0, 0.035, depth) * exp(-depth * 0.36);
  return clamp(causticField * (1.32 + scrollEnergy * 0.16) * depthFade, 0.0, 1.6);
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
  vec3 L = normalize(uSunDir + vec3(uPointerBias.x * 0.11, uPointerBias.y * 0.08, 0.0));

  // Transicion progresiva espacial + uniforme de esmalte vitreo a piedra caliza (Estancia III)
  float spatialStone = uStoneTransitionRange.y > uStoneTransitionRange.x
    ? smoothstep(uStoneTransitionRange.x, uStoneTransitionRange.y, vWorldPos.x)
    : 0.0;
  float stoneFactor = clamp(max(uCeramicToStoneFactor, spatialStone), 0.0, 1.0);
  float glazeFactor = 1.0 - stoneFactor;

  // Coordenadas locales de baldosa
  vec2 tileId = floor(vTileUv);
  vec2 cellUv = fract(vTileUv) - 0.5;
  float tileHash = hash12(tileId);
  vec2 tileRand2 = hash22(tileId) - 0.5;

  // Junta mineral 3.5 % del modulo (halfSize = 0.4825 -> margen 0.0175 por lado)
  float sdf = tileEdgeDistance(cellUv, 0.4825, 0.024);
  float groutMask = smoothstep(-0.008, 0.006, sdf);
  float tileMask = 1.0 - groutMask;

  // Menisco perimetral donde la tension superficial acumula esmalte antes de cocer
  float edgeBand = smoothstep(-0.095, -0.010, sdf) * tileMask;

  // Desalineacion artesanal ±1.2 grados + bisel redondeado continuo
  vec2 tileTilt = tileRand2 * 0.036;
  vec2 rimWeight = max(abs(cellUv) - vec2(0.385), 0.0);
  vec2 bevelGrad = sign(cellUv) * rimWeight * 3.1 * tileMask;

#ifdef ENABLE_FBM
  float glazeWaveU = valueNoise2D(vTileUv * 2.1 + tileId * 0.7) - 0.5;
  float glazeWaveV = valueNoise2D(vTileUv * 2.1 + vec2(17.3, 9.1) + tileId * 0.7) - 0.5;
  vec2 artisanPerturb = (tileTilt + vec2(glazeWaveU, glazeWaveV) * 0.042 + bevelGrad) * tileMask;
#else
  vec2 artisanPerturb = (tileTilt + bevelGrad) * tileMask;
#endif

  // Normal de piedra caliza con estriado mineral horizontal frente al esmalte vitreo
  float stoneGrain = valueNoise2D(vec2(vWorldPos.x * 8.0 + vWorldPos.z * 8.0, vWorldPos.y * 22.0)) - 0.5;
  vec2 normalOffset = mix(artisanPerturb, vec2(stoneGrain * 0.11, stoneGrain * 0.07), stoneFactor);
  vec3 N = normalize(Ngeom + T * normalOffset.x + B * normalOffset.y);

  // Coordenada de vista en espacio tangente para paralaje de refraccion interna
  vec3 Vt = vec3(dot(V, T), dot(V, B), max(dot(V, N), 0.28));
  float glazingVariation = 1.0 + (tileHash - 0.5) * 0.20 + edgeBand * uTileEdgePool * 1.45;
  float localThickness = uGlazeThickness * glazingVariation;
  vec2 parallaxUv = cellUv + (Vt.xy / Vt.z) * localThickness;

  // Capa ceramica interna: bizcocho + micro-craquelado organico sumergido bajo el esmalte
#ifdef ENABLE_FBM
  float clayGrain = fbm2(parallaxUv * 9.0 + tileId * 3.7);
  vec2 craqWarp = vec2(sin(parallaxUv.y * 8.5 + tileHash * 6.0), cos(parallaxUv.x * 8.5 - tileHash * 6.0)) * 0.14;
  vec2 craq = voronoiF1F2((parallaxUv + craqWarp) * 4.4 + tileId * 1.9 + vec2(tileHash * 2.7), 0.88);
  float tileCrazingWeight = smoothstep(0.18, 0.92, tileHash);
  float crackLine = (1.0 - smoothstep(0.006, 0.026, craq.y)) * tileCrazingWeight;
  float innerScalar = clayGrain * 0.14 - crackLine * 0.24;
#else
  float crackLine = 0.0;
  float innerScalar = valueNoise2D(parallaxUv * 8.5 + tileId * 3.1) * 0.08;
#endif

  float grazingRatio = 1.0 - clamp(dot(N, V), 0.0, 1.0);
#ifdef ENABLE_DISPERSION
  vec2 dispVec = (Vt.xy / Vt.z) * (0.015 * (grazingRatio * 0.85 + edgeBand * 0.70));
  float grainR = valueNoise2D((parallaxUv - dispVec) * 9.0 + tileId * 3.7) * 0.08;
  float grainB = valueNoise2D((parallaxUv + dispVec) * 9.0 + tileId * 3.7) * 0.08;
  vec3 internalMod = vec3(innerScalar + grainR, innerScalar, innerScalar + grainB);
#else
  vec3 internalMod = vec3(innerScalar);
#endif
  vec3 biscuitBase = uBiscuitWarmth * (vec3(1.0) + internalMod);

  // Absorcion Beer-Lambert con dispersion cromatica fisica por longitud de onda
  float NdotV = max(dot(N, V), 0.28);
  float NdotL = max(dot(N, L), 0.0);
  float opticalPath = localThickness * 22.0 * (1.0 / NdotV + 1.0 / max(NdotL, 0.28));
  vec3 wavelengthFactor = vec3(1.03, 1.0, 0.96);
  vec3 sigma = (vec3(1.0) - uGlazeBody) * uAbsorptionDensity * wavelengthFactor;
  vec3 transmittance = exp(-sigma * opticalPath);
  vec3 glazeColor = mix(uGlazeAbsorption * 0.80, biscuitBase * transmittance + uGlazeBody * 0.16, 0.91);
  glazeColor += uGlazeBody * (crackLine * (0.04 + grazingRatio * 0.08) * (1.0 - edgeBand * 0.6));

  // Piedra caliza calada (Estancia III y brocales) con veta mineral porosa y silleria
  float mineralVeins = fbm2(vWorldPos.xz * 3.4 + vec2(vWorldPos.y * 5.2, 0.0)) * 0.12;
  float microPit = (valueNoise2D(vWorldPos.xz * 26.0 + vWorldPos.xy * 18.0) - 0.5) * 0.055;
  float slabJoint = 1.0 - smoothstep(0.0, 0.014, abs(fract(vWorldPos.x * 0.55) - 0.5));
  vec3 limestoneDiffuse = uStoneColor * (0.91 + mineralVeins + microPit - slabJoint * 0.09);
  vec3 tileOrMortar = mix(glazeColor, uMortarColor * 0.92, groutMask);
  vec3 baseAlbedo = mix(tileOrMortar, limestoneDiffuse, stoneFactor);

  // Oclusion ambiental arquitectonica en esquinas oeste (-2.15), este (uEastWallX) y fondo (-0.34)
  float westCornerDist = length(vec2(max(vWorldPos.x + 2.15, 0.0), max(vWorldPos.z + 1.65, 0.0)));
  float eastCornerDist = length(vec2(max(uEastWallX - vWorldPos.x, 0.0), max(vWorldPos.z + 1.65, 0.0)));
  float cornerDist = min(westCornerDist, eastCornerDist);
  float cornerAo = mix(0.68, 1.0, smoothstep(0.0, 0.42, cornerDist));
  float floorAo = mix(0.78, 1.0, smoothstep(-0.34, 0.12, vWorldPos.y));
  float archAo = cornerAo * floorAo;

  // Luz solar rasante filtrada por celosia + descenso al ocaso (uDuskFactor -> 9 deg)
  float louverSun = sampleSunLouverMask(vWorldPos, L, uTime);
  vec3 sunTint = mix(uSunColor, uSunColor * vec3(1.08, 0.74, 0.48), uDuskFactor * 0.85);
  vec3 ambientSky = mix(uStoneColor, uGlazeBody, 0.14 * glazeFactor) * mix(1.0, 0.30, uDuskFactor);
  vec3 diffuseLight = ambientSky * (0.38 + 0.16 * max(N.y, 0.0)) * archAo
    + sunTint * (NdotL * louverSun * mix(1.12, 0.62, uDuskFactor));
  vec3 litColor = baseAlbedo * diffuseLight;

  // Causticas solares en zonas sumergidas
  float caustics = sampleWaterCaustics(vWorldPos, L, uTime, uScrollEnergy);
  litColor += uCausticColor * (caustics * louverSun * mix(0.78, 0.38, uDuskFactor));

  // Rebote ascendente de agua sobre piedra caliza y muros secos cercanos al estanque (reforzado en Estancia III)
  float heightAboveWater = max(vWorldPos.y - uWaterLevel, 0.0);
  float bounceAtten = exp(-heightAboveWater * 1.40) * (1.0 - smoothstep(0.0, 1.5, heightAboveWater));
  float waterShimmer = 0.55 + 0.45 * sin(vWorldPos.x * 3.1 + vWorldPos.z * 2.4 + uTime * (1.35 + uScrollEnergy * 0.6));
  float craftBounceBoost = 1.0 + stoneFactor * 0.55;
  litColor += uCausticColor * (bounceAtten * waterShimmer * louverSun * 0.13 * craftBounceBoost);

  // Luminaria mineral sumergida en el Patinillo al ocaso (Estancia IV)
  float patinilloSpatial = smoothstep(uDuskZoneX - 1.2, uDuskZoneX + 1.4, vWorldPos.x);
  float verticalGlow = exp(-abs(vWorldPos.y + 0.12) * 2.15) * (1.0 - smoothstep(0.25, 1.65, vWorldPos.y));
  float submersedBoost = mix(1.0, 1.55, step(vWorldPos.y, uWaterLevel));
  litColor += uDuskGlowColor * (uDuskFactor * patinilloSpatial * verticalGlow * submersedBoost * 0.92);

  // Menisco humedo justo en la linea de flotacion (y = uWaterLevel)
  float wetBand = 1.0 - smoothstep(0.0, 0.06, abs(vWorldPos.y - uWaterLevel));
  litColor *= mix(1.0, 0.78, wetBand);

  // Fresnel de Schlick (IOR vitreo 1.54) + Especular GGX rasante
  float f0 = pow((1.0 - uIorGlaze) / (1.0 + uIorGlaze), 2.0);
  float fresnel = f0 + (1.0 - f0) * pow(1.0 - max(dot(N, V), 0.0), 5.0);
  float activeRoughness = mix(
    mix(uGlazeRoughness + edgeBand * 0.025, uMortarRoughness, groutMask),
    uStoneRoughness - wetBand * 0.35,
    stoneFactor
  );
  float spec = ggxSpecular(N, V, L, activeRoughness);
  float specWeight = mix(tileMask, wetBand * 0.40, stoneFactor);
  vec3 specularLight = sunTint * spec * mix(0.35, 1.0, fresnel) * louverSun * specWeight * 0.68;

  // Reflexion mineral del cielo en esmalte a angulos rasantes
  vec3 fresnelRim = mix(uStoneColor, uCausticColor, 0.25) * fresnel * glazeFactor * tileMask * mix(0.34, 0.24, uDuskFactor);

  vec3 finalColor = litColor + specularLight + fresnelRim;
  finalColor = finalColor / (finalColor + vec3(0.45)) * 1.35;

  fragColor = vec4(linearToSrgb(finalColor), 1.0);
}
