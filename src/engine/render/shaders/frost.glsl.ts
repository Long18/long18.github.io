import { ICE_GLSL } from './ice.glsl';

const FROST_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

export const FROST_TRAIL_FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D uPrevious;
uniform vec2 uCursor;
uniform float uRadius;
uniform float uStrength;
uniform float uFade;
uniform float uHeadFade;
uniform float uAspect;
uniform float uSpread;
uniform float uStep;
uniform vec2 uAxis;
varying vec2 vUv;
${ICE_GLSL}
void main() {
  vec2 last = texture2D(uPrevious, vUv).rg;
  float iceHere = ice(vUv, uAspect);
  if (uSpread > 0.5) {
    vec2 offset = uAxis * uStep * (0.4 + 1.2 * iceHere) * vec2(1.0, uAspect);
    float grown = last.r;
    grown = max(grown, texture2D(uPrevious, vUv + offset).r * 0.92);
    grown = max(grown, texture2D(uPrevious, vUv - offset).r * 0.92);
    grown = max(grown, texture2D(uPrevious, vUv + offset * 2.0).r * 0.8464);
    grown = max(grown, texture2D(uPrevious, vUv - offset * 2.0).r * 0.8464);
    gl_FragColor = vec4(grown, last.g * uHeadFade, 0.0, 1.0);
    return;
  }
  vec2 toCursor = (vUv - uCursor) * vec2(uAspect, 1.0);
  float disc = 1.0 - smoothstep(0.0, uRadius, length(toCursor));
  float grip = clamp((pow(iceHere, 0.4545) - 0.5) * 5.0, 0.0, 5.0);
  float trail = max(last.r * uFade, disc * grip * uStrength);
  float head = max(last.g * uHeadFade, disc * uStrength);
  gl_FragColor = vec4(trail, head, 0.0, 1.0);
}
`;

export const FROST_SCREEN_FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D tDiffuse;
uniform sampler2D tTrail;
uniform float uTime;
uniform float uAspect;
uniform float uFreeze;
uniform float uMelt;
uniform float uWhite;
uniform vec3 uPaper;
uniform vec3 uEdge;
varying vec2 vUv;
${ICE_GLSL}
void main() {
  vec2 trail = texture2D(tTrail, vUv).rg;
  float cleared = trail.r;
  float iceHere = ice(vUv, uAspect);
  float grain = hash(vUv * 731.0 + fract(uTime));
  float r = length((vUv - 0.5) * vec2(uAspect, 1.0));
  // Same reach as frostCoversPixel in frost-drive.ts: 0 is clear, 1 covers the frame.
  float reach = uFreeze * 1.25;
  float frozen = 1.0 - smoothstep(reach - 0.12, reach, r);
  float meltEdge = uMelt - 0.2 + (iceHere - 0.5) * 0.2;
  float unmelted = smoothstep(meltEdge - 0.05, meltEdge + 0.05, r);
  float e = 0.004;
  vec2 slope = vec2(
    ice(vUv + vec2(e, 0.0), uAspect) - ice(vUv - vec2(e, 0.0), uAspect),
    ice(vUv + vec2(0.0, e), uAspect) - ice(vUv - vec2(0.0, e), uAspect)
  );
  float covered = clamp(1.0 - cleared, 0.0, 1.0) * frozen * unmelted;
  vec4 scene = texture2D(tDiffuse, vUv + slope * 0.6 * iceHere * covered);
  scene.rgb = mix(scene.rgb, uPaper, 1.0 - smoothstep(uWhite - 0.7, uWhite, r));
  vec3 frost = mix(scene.rgb, uPaper * (0.2 + 0.8 * iceHere * iceHere), 0.75);
  float alpha = clamp(1.0 - cleared, 0.0, 1.0);
  float rim = smoothstep(0.5, 0.7, cleared) * (1.0 - smoothstep(0.7, 0.95, cleared));
  alpha = mix(alpha, alpha * clamp(0.5 + (iceHere - 0.5) * 2.5, 0.0, 1.0), rim);
  alpha = clamp(alpha * (0.8 + 0.2 * grain), 0.0, 1.0);
  float freezing = smoothstep(0.0, 0.5, frozen) * (1.0 - smoothstep(0.5, 1.0, frozen));
  freezing = clamp(freezing + (grain - 0.5) * 0.06, 0.0, 1.0);
  frost = mix(frost, mix(uPaper, uEdge, 0.5), freezing);
  alpha = max(alpha * frozen, freezing);
  float glow = max(
    smoothstep(0.05, 0.5, min(cleared, 2.0)) * (1.0 - smoothstep(0.5, 1.2, min(cleared, 2.0))),
    smoothstep(0.15, 0.5, trail.g)
  );
  frost = mix(frost, uPaper, glow);
  alpha = max(alpha, glow);
  alpha *= unmelted;
  float meltRim = 4.0 * unmelted * (1.0 - unmelted);
  frost = mix(frost, uPaper, meltRim);
  alpha = max(alpha, meltRim);
  float seam = iceSeam(vUv, uAspect) * frozen * unmelted;
  frost = mix(frost, frost * vec3(0.62, 0.7, 0.78), seam);
  gl_FragColor = vec4(mix(scene.rgb, frost, alpha), scene.a);
}
`;

export const frostVertexShader = FROST_VERTEX;