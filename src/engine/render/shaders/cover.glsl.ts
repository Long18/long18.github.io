export const COVER_FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tDiffuse;
uniform sampler2D tOutgoing;
uniform float uTime;
uniform float uT;
uniform float uKind;
uniform float uWhite;
uniform vec2 uImpact;
uniform float uUseOutgoing;

float kindPaper() { return 0.0; }
float kindShatter() { return 1.0; }
float kindTunnel() { return 2.0; }

float radialCell(vec2 p, vec2 center) {
  vec2 d = p - center;
  float ang = atan(d.y, d.x);
  float rad = length(d);
  float spoke = floor((ang + 3.14159) / (3.14159 / 8.0));
  float ring = floor(rad * 9.0);
  return fract(sin(spoke * 12.9898 + ring * 78.233) * 43758.5453);
}

void main() {
  vec4 scene = texture2D(tDiffuse, vUv);
  vec4 outgoing = texture2D(tOutgoing, vUv);
  vec3 color = scene.rgb;

  if (uKind < 0.5) {
    gl_FragColor = vec4(color, scene.a);
    return;
  }

  if (uKind < 1.5) {
  float mixAmt = uUseOutgoing * (1.0 - smoothstep(uT, uT + 0.35, uT + radialCell(vUv, uImpact) * 0.4));
    vec3 kept = mix(scene.rgb, outgoing.rgb, mixAmt);
    float crack = smoothstep(uT, uT + 0.2, length(vUv - uImpact)) * step(uT, 0.25);
    color = mix(kept, scene.rgb, crack);
    gl_FragColor = vec4(color, scene.a);
    return;
  }

  float f = uT * uT;
  float rings = 0.35 + 0.65 * uT;
  float band = abs(sin((length(vUv - 0.5) * 18.0) - uTime * 3.0 - f * 6.0));
  color += vec3(0.15, 0.14, 0.12) * band * rings * 0.35;
  float disc = smoothstep(0.15 * (1.0 - uT), 0.02, length(vUv - 0.5));
  color = mix(color, vec3(1.0), disc * uWhite);
  gl_FragColor = vec4(color, scene.a);
}
`;