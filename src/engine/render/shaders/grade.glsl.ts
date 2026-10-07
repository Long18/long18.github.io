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
uniform float uSeed;
uniform float uAspect;
uniform float uGrain;
uniform float uVignette;
uniform float uWhite;
uniform vec3 uPaper;
uniform float uExposure;
uniform float uContrast;
uniform float uSaturation;
uniform vec3 uTint;
uniform float uTintAmount;
uniform float uRipple;
uniform vec2 uRippleAt;
uniform float uRippleTime;
uniform float uRippleWidth;
uniform float uRays;
uniform vec2 uRaysAt;
uniform vec3 uRaysColor;
uniform float uAnimateGrain;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = vUv;
  float band = 0.0;
  if (uRipple > 0.0) {
    vec2 toRing = (vUv - uRippleAt) * vec2(uAspect, 1.0);
    float d = length(toRing);
    float wave = sin((d - uRippleTime * 0.25) * 6.2831853 / uRippleWidth);
    float reach = exp(-d * 1.2);
    band = pow(0.5 + 0.5 * wave, 6.0) * reach * uRipple;
    uv -= toRing / max(d, 1e-4) / vec2(uAspect, 1.0) * wave * reach * uRipple * 0.012;
  }
  vec4 color = texture2D(tDiffuse, uv);
  color.rgb += uPaper * band * 0.5;
  if (uRays > 0.0) {
    vec2 dir = (vUv - uRaysAt) * vec2(uAspect, 1.0);
    float r = length(dir);
    float a = atan(dir.y, dir.x);
    float s = 0.5 + 0.5 * sin(a * 13.0 + sin(a * 5.0 + uTime * 0.3) * 2.0 + uTime * 0.15);
    s *= 0.5 + 0.5 * sin(a * 29.0 - uTime * 0.21 + 1.7);
    float shafts = (0.15 + 0.85 * s * s) * exp(-r * 1.3);
    color.rgb += uRaysColor * shafts * uRays;
  }
  color.rgb *= uExposure;
  color.rgb = (color.rgb - 0.5) * uContrast + 0.5;
  float luma = dot(color.rgb, vec3(0.2126, 0.7152, 0.0722));
  color.rgb = mix(vec3(luma), color.rgb, uSaturation);
  vec3 tinted = uTint * (luma / max(dot(uTint, vec3(0.2126, 0.7152, 0.0722)), 1e-3));
  color.rgb = mix(color.rgb, tinted, uTintAmount);
  float seed = uAnimateGrain > 0.5 ? uSeed : 0.0;
  color.rgb += (hash(gl_FragCoord.xy + seed * 97.0) - 0.5) * uGrain;
  color.rgb *= mix(1.0 - uVignette, 1.0, smoothstep(0.9, 0.25, length(vUv - 0.5)));
  float paper = 1.0 - smoothstep(uWhite * 1.05 - 0.3, uWhite * 1.05, length(vUv - 0.5));
  color.rgb = mix(color.rgb, uPaper, paper);
  gl_FragColor = color;
}
`;