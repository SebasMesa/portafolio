// Uniformes globales y metricas arquitectonicas por superficie
uniform vec2 uTileScale;

out vec2 vUv;
out vec2 vTileUv;
out vec3 vWorldPos;
out vec3 vWorldNormal;
out vec3 vWorldTangent;
out vec3 vWorldBitangent;

void main() {
  vUv = uv;
  vTileUv = uv * uTileScale;

  vec4 localPos = vec4(position, 1.0);
  vec3 localNormal = normal;

#ifdef USE_INSTANCING
  localPos = instanceMatrix * localPos;
  localNormal = mat3(instanceMatrix) * localNormal;
#endif

  vec4 worldPos4 = modelMatrix * localPos;
  vWorldPos = worldPos4.xyz;

  mat3 normalWorldMat = mat3(modelMatrix);
  vec3 nW = normalize(normalWorldMat * localNormal);
  vWorldNormal = nW;

  // Base ortonormal tangente consistente para muros verticales, suelo y bordillos
  vec3 upRef = abs(nW.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
  vec3 tW = normalize(cross(upRef, nW));
  vec3 bW = normalize(cross(nW, tW));
  vWorldTangent = tW;
  vWorldBitangent = bW;

  gl_Position = projectionMatrix * viewMatrix * worldPos4;
}
