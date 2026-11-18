uniform float uTime;
uniform float uScrollEnergy;
uniform vec4 uRipples[6];

out vec2 vUv;
out vec3 vWorldPos;
out float vWaveHeight;

void main() {
  vUv = uv;
  vec4 baseWorld = modelMatrix * vec4(position, 1.0);
  float wave = sampleWaveField(baseWorld.xz, uTime, uScrollEnergy, uRipples) * 0.55;
  baseWorld.y += wave;
  vWorldPos = baseWorld.xyz;
  vWaveHeight = wave;

  gl_Position = projectionMatrix * viewMatrix * baseWorld;
}
