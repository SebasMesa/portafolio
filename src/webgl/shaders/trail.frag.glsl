#version 300 es
precision highp float;
precision mediump sampler2D;

in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uPrevTrail;
uniform vec2 uTexelSize;
uniform vec2 uPointer;
uniform vec2 uPointerVelocity;
uniform float uScrollImpulse;
uniform float uDt;
uniform float uIsFloat;
uniform float uPointerActive;

void main() {
  vec4 prev = texture(uPrevTrail, vUv);
  vec2 neutralRg = mix(vec2(0.5), vec2(0.0), uIsFloat);

  // Difusion suave de 4 vecinos para estela fluida sin bordes pixelados
  vec4 n = texture(uPrevTrail, vUv + vec2(0.0, uTexelSize.y));
  vec4 s = texture(uPrevTrail, vUv - vec2(0.0, uTexelSize.y));
  vec4 e = texture(uPrevTrail, vUv + vec2(uTexelSize.x, 0.0));
  vec4 w = texture(uPrevTrail, vUv - vec2(uTexelSize.x, 0.0));
  vec4 diffused = mix(prev, (n + s + e + w) * 0.25, 0.34);

  vec2 vel = diffused.rg - neutralRg;
  float energy = diffused.b;

  float decayVel = exp(-uDt * 3.4);
  float decayEnergy = exp(-uDt * 2.2);
  vel *= decayVel;
  energy *= decayEnergy;

  // Inyeccion gaussiana centrada en el puntero
  vec2 diff = vUv - uPointer;
  float dist2 = dot(diff, diff);
  float radius = 0.0048;
  float splat = exp(-dist2 / radius) * uPointerActive;

  float speed = clamp(length(uPointerVelocity), 0.0, 2.2);
  vec2 push = uPointerVelocity * 0.65 * splat;
  vel = clamp(vel + push, vec2(-0.48), vec2(0.48));

  float scrollEnergy = abs(uScrollImpulse) * 0.06 * exp(-abs(vUv.y - 0.5) * 2.4);
  energy = clamp(energy + splat * (0.28 + speed * 0.62) + scrollEnergy, 0.0, 1.0);

  vec2 outRg = clamp(vel + neutralRg, vec2(0.0), vec2(1.0));
  fragColor = vec4(outRg, energy, 1.0);
}
