import { DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, Vector4, type Texture } from 'three';

import { loadZeroAtlas } from '../../zero/zero-ktx2';
import { buildClippings } from './stack-clippings';

/* The bill in `leather-money-shreds.ktx2`, as fractions of the sheet measured from its top-left (portrait; shown turned on its side). */
const RECT = { u0: 0.7225, v0: 0, u1: 1, v1: 0.628 };
const ASPECT = ((RECT.u1 - RECT.u0) / (RECT.v1 - RECT.v0)); // width over height of the portrait bill

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/* Burn: distance to the nearest edge (small at the rim) mixed with fbm noise; what falls below the moving threshold is gone, the rim of the cut glows like an ember. */
const FRAG = `
uniform sampler2D uMap; uniform vec4 uRect; uniform float uBurn; uniform float uSeed; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.0; a *= 0.5; } return v; }
void main(){
  float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)) * 2.0;
  float burn = 0.5 * edgeDist + 0.5 * fbm(vUv * 6.0);
  float edge = burn - uBurn * 1.5;
  if (edge < 0.0) discard;
  // the bill's own corner of the sheet; the sheet's v runs up from the bottom
  vec2 sheet = vec2(uRect.x + vUv.x * (uRect.z - uRect.x), 1.0 - uRect.y - (1.0 - vUv.y) * (uRect.w - uRect.y));
  vec3 col = texture2D(uMap, sheet).rgb * 1.4; // Zero's bill reads lighter than the sheet's flat grade
  float ember = 1.0 - smoothstep(0.0, 0.09, edge);
  col = mix(col, vec3(0.08, 0.04, 0.02), smoothstep(0.0, 0.18, 0.18 - edge) * 0.6);
  col = mix(col, vec3(2.0, 0.7, 0.15), ember);
  gl_FragColor = vec4(col, 1.0);
}`;

/** A bill that burns from its rim inwards as `burn(0..1)` rises, and un-burns as it falls again. `long` is its long side in world units. */
export function buildBill(long: number, seed: number) {
  const geometry = new PlaneGeometry(long * ASPECT, long);
  const material = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: DoubleSide,
    uniforms: { uMap: { value: null as Texture | null }, uRect: { value: new Vector4(RECT.u0, RECT.v0, RECT.u1, RECT.v1) }, uBurn: { value: 0 }, uSeed: { value: seed } },
  });
  const mesh = new Mesh(geometry, material);
  mesh.visible = false; // until the sheet arrives
  return {
    mesh,
    ready(map: Texture) {
      material.uniforms.uMap!.value = map;
      mesh.visible = true;
    },
    burn(amount: number) {
      material.uniforms.uBurn!.value = amount;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}

/** The giant bill the hand rests on, and the smaller ones that fall around it. */
export function buildMoney(smallCount: number) {
  const root = new Group();
  root.name = 'money';
  const big = buildBill(7, 1);
  big.mesh.rotation.z = Math.PI / 2; // the sheet's bill is portrait; lay it on its side
  big.mesh.position.set(0, 1.9, 0);
  root.add(big.mesh);
  const small = Array.from({ length: smallCount }, (_, i) => {
    const bill = buildBill(1.6, 3 + i * 7.3);
    root.add(bill.mesh);
    return { bill, phase: i / smallCount, x: ((i * 37) % 11) / 11 * 9 - 4.5, z: -1 - ((i * 53) % 7) * 0.5 };
  });
  const clippings = buildClippings();
  root.add(clippings.root);
  let sheet: Texture | null = null;
  let alive = true;
  void loadZeroAtlas('leather-money-shreds')
    .then((tex) => {
      if (!alive) return tex.dispose();
      sheet = tex;
      big.ready(tex);
      clippings.ready(tex);
      for (const s of small) s.bill.ready(tex);
    })
    .catch(() => {});
  return {
    root,
    update(t: number, time: number) {
      const burn = Math.min(1, Math.max(0, (t - 0.25) / 0.5));
      big.burn(burn);
      clippings.show(Math.min(1, Math.max(0, (t - 0.6) / 0.2)));
      clippings.update(time);
      for (const s of small) {
        const fall = (s.phase + t * 1.5 + time * 0.03) % 1;
        s.bill.mesh.position.set(s.x, 6.5 - fall * 8, s.z);
        s.bill.mesh.rotation.set(fall * 3 + s.phase * 6, fall * 2, s.phase * 4);
        s.bill.burn(burn);
      }
    },
    dispose() {
      alive = false;
      sheet?.dispose();
      big.dispose();
      clippings.dispose();
      for (const s of small) s.bill.dispose();
      root.clear();
    },
  };
}
