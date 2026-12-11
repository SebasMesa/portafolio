#version 300 es
precision highp float;
precision mediump sampler2D;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uTrailTex;
uniform vec2 uResolution;
uniform float uTime;
uniform float uScrollOffset;
uniform float uIsFloat;
uniform float uOctaves;
uniform float uEnableDispersion;

uniform vec3 uCoreColor;
uniform vec3 uCausticColor;
uniform vec3 uSheenColor;
uniform float uLightMode;
uniform float uCausticStrength;

vec3 hash33(vec3 p) {
  p = vec3(
    dot(p, vec3(127.1, 311.7, 74.7)),
    dot(p, vec3(269.5, 183.3, 246.1)),
    dot(p, vec3(113.5, 271.9, 124.6))
  );
  return fract(sin(p) * 43758.5453123);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 u = f * f * (3.0 - 2.0 * f);

  float n000 = dot(hash33(i + vec3(0.0, 0.0, 0.0)) - 0.5, f - vec3(0.0, 0.0, 0.0));
  float n100 = dot(hash33(i + vec3(1.0, 0.0, 0.0)) - 0.5, f - vec3(1.0, 0.0, 0.0));
  float n010 = dot(hash33(i + vec3(0.0, 1.0, 0.0)) - 0.5, f - vec3(0.0, 1.0, 0.0));
  float n110 = dot(hash33(i + vec3(1.0, 1.0, 0.0)) - 0.5, f - vec3(1.0, 1.0, 0.0));
  float n001 = dot(hash33(i + vec3(0.0, 0.0, 1.0)) - 0.5, f - vec3(0.0, 0.0, 1.0));
  float n101 = dot(hash33(i + vec3(1.0, 0.0, 1.0)) - 0.5, f - vec3(1.0, 0.0, 1.0));
  float n011 = dot(hash33(i + vec3(0.0, 1.0, 1.0)) - 0.5, f - vec3(0.0, 1.0, 1.0));
  float n111 = dot(hash33(i + vec3(1.0, 1.0, 1.0)) - 0.5, f - vec3(1.0, 1.0, 1.0));

  float nx00 = mix(n000, n100, u.x);
  float nx10 = mix(n010, n110, u.x);
  float nx01 = mix(n001, n101, u.x);
  float nx11 = mix(n011, n111, u.x);

  float nxy0 = mix(nx00, nx10, u.y);
  float nxy1 = mix(nx01, nx11, u.y);

  return mix(nxy0, nxy1, u.z) + 0.5;
}

float fbm(vec3 p) {
  float value = 0.0;
  float amp = 0.5;
  int maxOct = int(uOctaves + 0.5);
  for (int i = 0; i < 4; i++) {
    if (i >= maxOct) break;
    value += amp * noise3(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return value;
}

float causticBand(vec2 uvCoord, vec3 warp, float energyWake) {
  float primary = pow(1.0 - abs(sin(uvCoord.x * 4.4 + uvCoord.y * 2.8 + warp.x * 3.8)), 18.0);
  float secondary = pow(1.0 - abs(cos(uvCoord.y * 6.4 - uvCoord.x * 3.3 - warp.y * 3.1)), 26.0);
  return (primary * 0.64 + secondary * 0.36) * (1.0 + energyWake * 1.45);
}

void main() {
  float minDim = max(min(uResolution.x, uResolution.y), 1.0);
  vec2 st = (gl_FragCoord.xy - 0.5 * uResolution) / minDim;

  // Estela tactil desde el FBO ping-pong
  vec4 trail = texture(uTrailTex, vUv);
  vec2 trailVel = (trail.rg - mix(vec2(0.5), vec2(0.0), uIsFloat)) * 2.0;
  float energyWake = trail.b;

  float t = uTime * 0.055;
  vec3 coord = vec3(st * vec2(1.35, 2.45) + vec2(t * 0.16, -uScrollOffset * 0.55), t * 0.42);

  vec3 q = vec3(
    fbm(coord),
    fbm(coord + vec3(4.7, 1.9, 2.3)),
    fbm(coord + vec3(1.3, 7.1, 3.8))
  );

  float field = fbm(coord + 0.44 * q);

  // Gradiente para normal de seda-vidrio combinada con perturbacion del puntero
  float eps = 0.008;
  float gx = fbm(coord + vec3(eps, 0.0, 0.0) + 0.44 * q) - field;
  float gy = fbm(coord + vec3(0.0, eps, 0.0) + 0.44 * q) - field;
  vec2 fieldGrad = vec2(gx, gy) * 9.5 + trailVel * 0.48;

  vec3 normal = normalize(vec3(-fieldGrad.x, -fieldGrad.y, 1.0));
  vec3 viewDir = vec3(0.0, 0.0, -1.0);

  // Refraccion segun Ley de Snell con dispersion cromatica sutil (IOR 1.505 -> 1.535)
  vec3 refrR = refract(viewDir, normal, 1.0 / 1.505);
  vec3 refrG = refract(viewDir, normal, 1.0 / 1.520);
  vec3 refrB = refract(viewDir, normal, 1.0 / 1.535);

  float dispMix = uEnableDispersion * 0.0038;
  vec2 uvG = st + refrG.xy * 0.24;
  vec2 uvR = st + refrR.xy * (0.24 - dispMix);
  vec2 uvB = st + refrB.xy * (0.24 + dispMix);

  float crestMask = smoothstep(0.76, 0.24, field);
  float cG = causticBand(uvG, q, energyWake) * crestMask;
  float cR = mix(cG, causticBand(uvR, q, energyWake) * crestMask, uEnableDispersion);
  float cB = mix(cG, causticBand(uvB, q, energyWake) * crestMask, uEnableDispersion);
  vec3 causticSplit = vec3(cR, cG, cB);

  // Modo oscuro (Obsidiana mineral) vs Modo claro (Piedra calida editorial)
  vec3 obsidianBg = mix(vec3(0.039, 0.051, 0.047), vec3(0.020, 0.026, 0.024), smoothstep(0.15, 1.15, length(st)));
  vec3 obsidianCore = uCoreColor * smoothstep(0.28, 0.86, field) * 0.56;
  float sheen = pow(clamp(field, 0.0, 1.0), 3.4) * smoothstep(1.15, 0.0, abs(st.y));
  vec3 obsidianSheen = uSheenColor * sheen * (0.12 + energyWake * 0.28);
  vec3 obsidianLight = uCausticColor * causticSplit * uCausticStrength * (1.0 + energyWake * 0.45);
  vec3 darkResult = obsidianBg + obsidianCore + obsidianSheen + obsidianLight;

  // En polaridad piedra mantenemos el fondo limpio y legible (>14:1 contraste para texto oscuro)
  vec3 stoneBg = vec3(0.953, 0.937, 0.910);
  float stoneMod = (field - 0.5) * 0.032 + cG * 0.028 + energyWake * 0.015;
  vec3 lightResult = mix(stoneBg, uCoreColor, 0.28) + (uSheenColor - stoneBg) * stoneMod;

  vec3 color = mix(darkResult, lightResult, uLightMode);

  // Viñeta suave en oscuridad y micro-grano filmico 35mm anti-banding
  float vignette = 1.0 - dot(st, st) * mix(0.26, 0.03, uLightMode);
  color *= clamp(vignette, 0.45, 1.0);

  float grainAmp = mix(0.016, 0.007, uLightMode);
  float grain = (hash33(vec3(gl_FragCoord.xy, fract(uTime) * 60.0)).r - 0.5) * grainAmp;
  color += grain;

  fragColor = vec4(clamp(color, 0.0, 1.0), 1.0);
}
