export const PANE_GLASS_VERTEX = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }`;

export const PANE_GLASS_FRAGMENT = `
  uniform sampler2D uMap;
  uniform float uAspect;
  uniform float uOpacity;
  uniform float uBright;
  uniform float uTime;
  uniform float uSeed;
  uniform vec3 uRim;
  uniform vec3 uTint;
  uniform float uSolid;
  uniform vec3 uSolidColor;
  varying vec2 vUv;
  void main() {
    vec2 q = (vUv - 0.5) * vec2(uAspect, 1.0);
    float r = 0.1;
    vec2 d = abs(q) - (vec2(uAspect, 1.0) * 0.5 - r);
    float sd = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
    float edge = -sd;
    float aa = max(fwidth(sd), 1e-4);
    float mask = 1.0 - smoothstep(-aa, aa, sd);
    vec2 s = sign(q);
    vec2 grad = (d.x > 0.0 || d.y > 0.0)
      ? normalize(max(d, vec2(1e-4))) * s
      : (d.x > d.y ? vec2(s.x, 0.0) : vec2(0.0, s.y));
    float bevel = 1.0 - smoothstep(0.0, 0.085, edge);
    float nz = 1.0 - 0.5 * bevel;
    vec2 bend = -grad * bevel * 0.09 / vec2(uAspect, 1.0);
    vec2 ripple = 0.004 * vec2(
      sin(vUv.y * 9.0 + uTime * 0.5 + uSeed),
      cos(vUv.x * 7.0 - uTime * 0.4 + uSeed));
    vec2 uv = vUv + bend + ripple;
    float split = 0.012 + 0.03 * bevel;
    vec3 col;
    if (uSolid > 0.5) {
      col = uSolidColor;
    } else {
      col = vec3(
        texture2D(uMap, (uv - 0.5) * (1.0 + split) + 0.5).r,
        texture2D(uMap, uv).g,
        texture2D(uMap, (uv - 0.5) * (1.0 - split) + 0.5).b);
    }
    col = mix(col, uTint, 0.22) * uBright;
    float fresnel = 0.04 + 0.96 * pow(1.0 - nz, 2.0) * 4.0;
    float sheen = smoothstep(0.9, 1.0, sin((q.x + q.y * 0.7) * 6.0 - uTime * 0.5 + uSeed)) * 0.1;
    float line = 1.0 - smoothstep(0.0, 0.012, abs(edge - 0.012));
    col += uRim * (fresnel * bevel * 0.9 + sheen * (1.0 - bevel) + line * 0.5);
    gl_FragColor = vec4(col, mask * uOpacity);
  }`;