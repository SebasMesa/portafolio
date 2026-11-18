uniform float uTime;
uniform float uDpr;
uniform float uReducedMotion;
uniform float uDuskFactor;

attribute vec3 aMoteData; // x = phase, y = sizeScale, z = shaftZone (0=umbral, 1=campus, 2=ocaso)

out float vBeamLuminance;
out float vZone;

void main() {
  float motion = 1.0 - uReducedMotion;
  float phase = aMoteData.x;

  vec3 pos = position;
  pos.x += sin(uTime * 0.28 + phase * 6.2831) * 0.14 * motion;
  pos.y += cos(uTime * 0.21 + phase * 4.7123) * 0.11 * motion;
  pos.z += sin(uTime * 0.24 + phase * 5.3407) * 0.12 * motion;

  // Simulacion ligera de cruce por el haz luminoso coloreado
  float pulse = 0.5 + 0.5 * sin(uTime * 0.65 + phase * 12.566 + pos.x * 0.85 + pos.y * 1.1);
  float beamGate = smoothstep(0.32, 0.88, pulse);

  float zone = aMoteData.z;
  float zoneVis = zone > 1.5 ? uDuskFactor : (1.0 - uDuskFactor * 0.75);
  vBeamLuminance = beamGate * zoneVis;
  vZone = zone;

  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  float dist = max(-mvPos.z, 0.5);
  gl_PointSize = clamp((13.0 * aMoteData.y * uDpr) / dist, 1.5, 9.0) * step(0.04, vBeamLuminance);
  gl_Position = projectionMatrix * mvPos;
}
