// Funciones matematicas deterministas compartidas entre materiales WebGL2 (GLSL 300 ES)

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float valueNoise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float value = 0.55 * valueNoise2D(p);
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  p = rot * p * 2.07;
  value += 0.275 * valueNoise2D(p);
  return value;
}

// Worley F1/F2 en un unico barrido 3x3: x = distancia al centro F1, y = grosor de arista (F2 - F1)
vec2 voronoiF1F2(vec2 p, float jitter) {
  vec2 n = floor(p);
  vec2 f = fract(p);
  float d1 = 8.0;
  float d2 = 8.0;

  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = (hash22(n + g) - 0.5) * jitter + 0.5;
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < d1) {
        d2 = d1;
        d1 = d;
      } else if (d < d2) {
        d2 = d;
      }
    }
  }

  float f1 = sqrt(d1);
  float f2 = sqrt(d2);
  return vec2(f1, f2 - f1);
}

// Campo analitico compartido de ondas de agua + impulsos del cursor (uRipples[6]: xy posXZ, z tBirth, w strength)
float sampleWaveField(vec2 worldXZ, float t, float scrollEnergy, vec4 ripples[6]) {
  float motionScale = 1.0 + clamp(scrollEnergy, 0.0, 1.0) * 0.35;
  float h = 0.0;
#if WAVE_OCTAVES >= 1
  h += 0.011 * motionScale * sin(dot(worldXZ, vec2(2.4, 1.35)) - t * 1.45);
#endif
#if WAVE_OCTAVES >= 2
  h += 0.008 * motionScale * sin(dot(worldXZ, vec2(-1.7, 2.65)) - t * 1.92 + 1.1);
#endif
#if WAVE_OCTAVES >= 3
  h += 0.005 * motionScale * sin(dot(worldXZ, vec2(3.8, -2.1)) - t * 2.45 + 2.3);
#endif
#if WAVE_OCTAVES >= 4
  h += 0.003 * motionScale * sin(dot(worldXZ, vec2(-4.2, -3.1)) - t * 3.15 + 0.7);
#endif

#if MAX_RIPPLES > 0
  for (int i = 0; i < MAX_RIPPLES; i++) {
    vec4 rp = ripples[i];
    if (rp.w > 0.001) {
      float age = max(t - rp.z, 0.0);
      if (age < 3.4) {
        float dist = length(worldXZ - rp.xy);
        float front = smoothstep(age * 1.55 + 0.25, age * 1.55 - 0.08, dist);
        float env = rp.w * exp(-1.85 * age) * exp(-1.25 * dist);
        h += 0.024 * front * env * sin(14.5 * dist - 9.5 * age);
      }
    }
  }
#endif
  return h;
}
