import { AdditiveBlending, BufferAttribute, BufferGeometry, Points, ShaderMaterial } from 'three';
import { sceneGlsl } from '../../../../styles/scene-rgb';

const COUNT = 250;

/* Zero's dust shaders (`Ax` / `jx` of the original page), with `uScale` for this set's larger units: depths and point sizes x scale. */
const VERT = /* glsl */ `attribute float aSize;
attribute float aSeed;
uniform float uPixelRatio;
uniform float uTime;
uniform float uOpacity;
uniform float uScale;
varying float vAlpha;
void main() {
  vec3 pos = position;
  pos.x += sin(uTime * 0.3 + aSeed * 6.283) * 0.15;
  pos.y += sin(uTime * 0.2 + aSeed * 4.1) * 0.1;
  vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
  float depth = -mvPos.z / uScale;
  gl_PointSize = aSize * uPixelRatio * (1.0 / depth);
  gl_Position = projectionMatrix * mvPos;
  vAlpha = smoothstep(12.0, 4.0, depth) * smoothstep(0.3, 1.0, depth) * uOpacity;
}`;

const FRAG = /* glsl */ `precision mediump float;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float alpha = smoothstep(0.5, 0.15, d) * vAlpha;
  gl_FragColor = vec4(${sceneGlsl('stackDust')}, alpha);
}`;

/**
 * Zero's stage-3 dust (`rS`): 250 grey additive points in x, y within +-1.5 and z 10 to 25 of Zero's scene, riding the flight
 * group (whose coordinates already take off Zero's travel `o`, so Zero's `uZOffset` is not needed). Shown with the
 * certificates (opacity hv(t, 0.385, 0.455)).
 */
export function buildDust(scale: number) {
  const pos = new Float32Array(COUNT * 3);
  const size = new Float32Array(COUNT);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i += 1) {
    pos.set([(Math.random() - 0.5) * 3, (Math.random() - 0.5) * 3, 10 + Math.random() * 15], i * 3);
    size[i] = 15 + Math.random() * 20;
    seed[i] = Math.random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(pos, 3));
  geometry.setAttribute('aSize', new BufferAttribute(size, 1));
  geometry.setAttribute('aSeed', new BufferAttribute(seed, 1));
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uPixelRatio: { value: Math.min(2, globalThis.devicePixelRatio ?? 1) }, uTime: { value: 0 }, uOpacity: { value: 0 }, uScale: { value: scale } },
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    update(opacity: number, time: number) {
      material.uniforms.uOpacity!.value = opacity;
      material.uniforms.uTime!.value = time;
      points.visible = opacity > 0.001;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
