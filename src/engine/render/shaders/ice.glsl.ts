/** Shared ice pattern helpers (prototype ICE_GLSL). */
export const ICE_GLSL = /* glsl */ `
float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
float cells(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d1 = 8.0;
  float d2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 o = vec2(hash(i + g), hash(i + g + 19.7));
      float d = length(g + o - f);
      if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
    }
  }
  return d2 - d1;
}
float iceSeam(vec2 uv, float aspect) {
  vec2 p = vec2(uv.x * aspect, uv.y);
  float n = fbm(p * 3.0);
  return 1.0 - smoothstep(0.0, 0.04, cells(p * 4.0 + n * 2.0));
}
float ice(vec2 uv, float aspect) {
  float n = fbm(vec2(uv.x * aspect, uv.y) * 3.0);
  float seam = iceSeam(uv, aspect);
  return clamp(0.25 + 0.55 * n + 0.35 * seam, 0.0, 1.0);
}
`;