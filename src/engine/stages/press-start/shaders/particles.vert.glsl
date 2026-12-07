attribute vec3 offset;
attribute float scale;
attribute float phase;
attribute vec3 color;

uniform float time;
uniform float uProgress;

varying float vAlpha;
varying vec3 vColor;

void main() {
  // Base position + offset animated by phase
  vec3 pos = position + offset;

  // Gentle upward drift and rotation
  float t = time + phase;
  pos.y += sin(t * 0.5) * 0.1;
  pos.x += sin(t * 0.3) * 0.05;
  pos.z += cos(t * 0.4) * 0.05;

  // Fade in/out based on progress through the gate
  float gateProgress = smoothstep(0.0, 0.3, uProgress);
  float gateExit = smoothstep(0.7, 1.0, uProgress);
  float life = 1.0 - gateExit;
  life *= gateProgress;

  // Twinkle effect
  float twinkle = sin(t * 3.0 + phase * 10.0) * 0.3 + 0.7;
  vAlpha = life * twinkle;
  vColor = color;

  // Apply scale
  vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
  gl_PointSize = scale * (300.0 / -mvPosition.z);
  gl_Position = projectionMatrix * mvPosition;
}