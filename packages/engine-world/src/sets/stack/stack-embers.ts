import { AdditiveBlending, BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three';
import { sceneGlsl } from '../../../../styles/scene-rgb';

/* Zero's ember points (vertex `Nx`, fragment `Px`), with `uScale` added because the money set works larger than Zero's scene. */
const VERT = /* glsl */ `
  attribute float aSize;
  attribute float aSeed;
  uniform float uPixelRatio;
  uniform float uTime;
  uniform float uOpacity;
  uniform float uScale;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    vec3 pos = position;
    float t = uTime + aSeed * 20.0;
    pos.x += sin(t * 0.5 + aSeed * 6.283) * 0.08;
    pos.y += sin(t * 0.7 + aSeed * 4.1) * 0.06;
    pos.z += sin(t * 0.3 + aSeed * 3.7) * 0.06;
    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    float depth = -mvPos.z / uScale;
    gl_PointSize = aSize * uPixelRatio * (1.0 / depth);
    gl_Position = projectionMatrix * mvPos;
    vAlpha = smoothstep(3.0, 0.5, depth) * smoothstep(0.05, 0.2, depth) * uOpacity;
    vSeed = aSeed;
  }`;
const FRAG = /* glsl */ `
  precision mediump float;
  varying float vAlpha;
  varying float vSeed;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float alpha = smoothstep(0.5, 0.1, d) * vAlpha;
    vec3 col = mix(vec3(${sceneGlsl('stackSparkLow')}), vec3(${sceneGlsl('stackSparkHigh')}), vSeed);
    gl_FragColor = vec4(col, alpha);
  }`;

const COUNT = 150;

/** 150 additive embers drifting round the bills; `update(time, opacity)` each frame. */
export function buildEmbers(scale: number) {
  const pos = new Float32Array(COUNT * 3);
  const size = new Float32Array(COUNT);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 0.8;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.6;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 0.9;
    size[i] = 5 + Math.random() * 7;
    seed[i] = Math.random();
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(pos, 3));
  geometry.setAttribute('aSize', new Float32BufferAttribute(size, 1));
  geometry.setAttribute('aSeed', new Float32BufferAttribute(seed, 1));
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    transparent: true,
    depthWrite: false,
    blending: AdditiveBlending,
    uniforms: { uPixelRatio: { value: Math.min(2, globalThis.devicePixelRatio || 1) }, uTime: { value: 0 }, uOpacity: { value: 0 }, uScale: { value: scale } },
  });
  const points = new Points(geometry, material);
  points.frustumCulled = false;
  return {
    points,
    update(time: number, opacity: number) {
      material.uniforms.uTime!.value = time;
      material.uniforms.uOpacity!.value = opacity;
      points.visible = opacity > 0.001;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
