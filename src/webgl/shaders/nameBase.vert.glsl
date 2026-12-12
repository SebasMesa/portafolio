#version 300 es
precision highp float;

in vec2 aPos;
out vec2 vUv;

void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
}
