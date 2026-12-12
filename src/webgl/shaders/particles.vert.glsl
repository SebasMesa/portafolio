#version 300 es
precision highp float;

in vec2 aPos;
in float aSize;
in float aAlpha;
in float aEnergy;
in float aShade;

uniform vec2 uResolution;
uniform float uDpr;

out float vAlpha;
out float vEnergy;
out float vShade;

void main() {
  vec2 zeroToOne = aPos / max(uResolution, vec2(1.0));
  vec2 clipSpace = zeroToOne * 2.0 - 1.0;
  gl_Position = vec4(clipSpace.x, -clipSpace.y, 0.0, 1.0);
  gl_PointSize = max(aSize * uDpr, 1.0);

  vAlpha = aAlpha;
  vEnergy = aEnergy;
  vShade = aShade;
}
