export function particleVertexShader(sizeMin: number, sizeMax: number): string {
  return /* glsl */ `
    uniform float uTime;
    uniform float uSwirl;
    uniform float uEntry;
    uniform vec3 uCentre;
    uniform vec3 uBox;
    uniform vec3 uDrift;
    uniform float uKind;
    attribute vec3 aOffset;
    attribute vec4 aSeed;
    varying vec2 vUv;
    varying float vFade;
    varying float vSeed;
    void main() {
      vUv = uv;
      vSeed = aSeed.x;
      vec3 p = aOffset + uDrift * uTime * (0.6 + 0.8 * aSeed.y);
      p.x += sin(uTime * (0.7 + aSeed.z) + aSeed.x * 40.0) * 0.04 * uBox.x;
      p.y += sin(uTime * (0.5 + aSeed.w) + aSeed.y * 40.0) * 0.04 * uBox.y;
      p = mod(p + uBox * 0.5, uBox) - uBox * 0.5;
      vec3 edge = 1.0 - abs(p) / (uBox * 0.5);
      vFade = smoothstep(0.0, 0.15, edge.x) * smoothstep(0.0, 0.15, edge.y) * smoothstep(0.0, 0.15, edge.z);
      float a = uSwirl * (0.7 + 0.6 * aSeed.z);
      p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
      float e = clamp(uEntry * 1.6 - aSeed.w * 0.6, 0.0, 1.0);
      e = e * e * (3.0 - 2.0 * e);
      p.x += (1.0 - e) * uBox.x;
      vFade *= e;
      vec4 view = modelViewMatrix * vec4(uCentre + p, 1.0);
      float size = mix(${sizeMin.toFixed(5)}, ${sizeMax.toFixed(5)}, aSeed.y) * length(modelMatrix[0].xyz);
      vec2 corner = position.xy;
      if (uKind == 1.0) {
        float spin = uTime * (0.3 + 0.9 * aSeed.z) + aSeed.x * 6.283;
        corner = mat2(cos(spin), -sin(spin), sin(spin), cos(spin)) * corner;
        corner.y *= 0.55 + 0.45 * abs(sin(uTime * (0.6 + aSeed.w) + aSeed.y * 9.0));
      }
      view.xy += corner * size;
      gl_Position = projectionMatrix * view;
    }`;
}

export const PARTICLE_FRAGMENT = /* glsl */ `
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
uniform float uTime;
uniform float uKind;
varying vec2 vUv;
varying float vFade;
varying float vSeed;
void main() {
  vec2 q = (vUv - 0.5) * 2.0;
  float r = length(q);
  vec3 color = uColor;
  float alpha;
  if (uKind == 0.0) {
    float core = step(max(abs(q.x), abs(q.y)), 0.3);
    float glow = exp(-r * 4.0) * 0.7;
    float twinkle = 0.7 + 0.3 * sin(uTime * 6.0 + vSeed * 50.0);
    alpha = (core + glow) * twinkle;
    color = mix(color, vec3(1.0), core * 0.5);
  } else if (uKind == 1.0) {
    float shape = 1.0 - smoothstep(0.75, 1.0, length(vec2(q.x, q.y * 1.4 + q.x * q.x * 0.4)));
    alpha = shape;
    color *= 0.8 + 0.4 * (0.5 - q.y * 0.5);
  } else if (uKind == 2.0) {
    alpha = exp(-r * r * 4.0) * 0.6;
  } else {
    float flicker = 0.6 + 0.4 * sin(uTime * 9.0 + vSeed * 70.0);
    alpha = exp(-r * r * 5.0) * flicker;
    color = mix(color, vec3(1.0, 0.95, 0.8), exp(-r * r * 20.0));
  }
  alpha *= vFade * uOpacity;
  if (alpha < 0.003) discard;
  gl_FragColor = vec4(color * alpha, alpha);
}`;