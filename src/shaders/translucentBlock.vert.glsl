uniform vec3 uBlockHalfSize;

attribute vec4 aInstanceData;

out vec3 vLocalPos;
out vec3 vWorldPos;
out vec3 vWorldNormal;
out vec3 vWorldTangent;
out vec3 vWorldBitangent;
out vec4 vBlockSeed;

void main() {
  vLocalPos = position;
  vBlockSeed = aInstanceData;

  vec4 localPos = vec4(position, 1.0);
  vec3 localNormal = normal;

#ifdef USE_INSTANCING
  localPos = instanceMatrix * localPos;
  localNormal = mat3(instanceMatrix) * localNormal;
#endif

  vec4 worldPos4 = modelMatrix * localPos;
  vWorldPos = worldPos4.xyz;

  vec3 nW = normalize(mat3(modelMatrix) * localNormal);
  vWorldNormal = nW;

  vec3 upRef = abs(nW.y) < 0.92 ? vec3(0.0, 1.0, 0.0) : vec3(0.0, 0.0, 1.0);
  vec3 tW = normalize(cross(upRef, nW));
  vec3 bW = normalize(cross(nW, tW));
  vWorldTangent = tW;
  vWorldBitangent = bW;

  gl_Position = projectionMatrix * viewMatrix * worldPos4;
}
