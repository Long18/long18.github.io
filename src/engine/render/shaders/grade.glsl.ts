export const GRADE_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const GRADE_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform float uTime;
uniform float uExposure;
uniform float uContrast;
uniform float uTint;
uniform vec3 uTintColor;
uniform float uVignette;
uniform float uGrain;
uniform float uPaper;
uniform float uAnimateGrain;

vec3 applyTint(vec3 color, vec3 tint, float amount) {
  float l = dot(color, vec3(0.2126, 0.7152, 0.0722));
  vec3 tinted = mix(vec3(l), tint, amount);
  return mix(color, tinted, amount);
}

float rand(vec2 co) {
  return fract(sin(dot(co, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
  vec4 base = texture2D(tDiffuse, vUv);
  vec3 color = base.rgb;
  color = (color - 0.5) * uContrast + 0.5;
  color *= uExposure;
  color = applyTint(color, uTintColor, uTint);
  color = mix(color, vec3(0.97, 0.96, 0.93), uPaper);
  vec2 uv = vUv - 0.5;
  float vig = 1.0 - uVignette * dot(uv, uv) * 3.2;
  color *= clamp(vig, 0.0, 1.0);
  if (uGrain > 0.0) {
    float seed = uAnimateGrain > 0.5 ? uTime : 0.0;
    float n = rand(vUv * 1200.0 + seed) - 0.5;
    color += n * uGrain;
  }
  gl_FragColor = vec4(color, base.a);
}
`;