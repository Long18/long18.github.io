varying float vAlpha;
varying vec3 vColor;

void main() {
  // Circular point with soft edge
  float dist = length(gl_PointCoord - vec2(0.5));
  float alpha = smoothstep(0.5, 0.1, dist) * vAlpha;

  // Additive blending for glow
  gl_FragColor = vec4(vColor, alpha);
}