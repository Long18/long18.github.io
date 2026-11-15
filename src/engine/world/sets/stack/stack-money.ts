import { CanvasTexture, DoubleSide, Group, Mesh, PlaneGeometry, ShaderMaterial, SRGBColorSpace, type Texture } from 'three';

const W = 1024;
const H = 440;

/** A green bill drawn on a canvas: border, portrait oval, big 100 and serials (Zero's own bill art stays in the atlas until its UVs are mapped). */
function drawBill(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const g = canvas.getContext('2d');
  if (g) {
    g.fillStyle = '#8fbf8a';
    g.fillRect(0, 0, W, H);
    g.strokeStyle = '#2f6b45';
    g.lineWidth = 14;
    g.strokeRect(18, 18, W - 36, H - 36);
    g.lineWidth = 3;
    g.strokeRect(44, 44, W - 88, H - 88);
    g.fillStyle = '#cfe6c4';
    g.beginPath();
    g.ellipse(W / 2, H / 2, 120, 150, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = '#2f6b45';
    g.font = '700 150px Georgia, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText('100', 150, H / 2);
    g.fillText('100', W - 150, H / 2);
    g.font = '700 26px ui-monospace, monospace';
    g.fillText('ZR 000 000 0', 200, 80);
    g.fillText('ZR 000 000 0', W - 200, H - 80);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
/* Burn: distance to the nearest edge (small at the rim) mixed with fbm noise; what falls below the moving threshold is gone, the rim of the cut glows like an ember. */
const FRAG = `
uniform sampler2D uMap; uniform float uBurn; uniform float uSeed; varying vec2 vUv;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a*noise(p); p *= 2.0; a *= 0.5; } return v; }
void main(){
  float edgeDist = min(min(vUv.x, 1.0 - vUv.x), min(vUv.y, 1.0 - vUv.y)) * 2.0;
  float burn = 0.5 * edgeDist + 0.5 * fbm(vUv * 6.0);
  float edge = burn - uBurn * 1.5;
  if (edge < 0.0) discard;
  vec3 col = texture2D(uMap, vUv).rgb;
  float ember = 1.0 - smoothstep(0.0, 0.09, edge);
  col = mix(col, vec3(0.08, 0.04, 0.02), smoothstep(0.0, 0.18, 0.18 - edge) * 0.6);
  col = mix(col, vec3(2.0, 0.7, 0.15), ember);
  gl_FragColor = vec4(col, 1.0);
}`;

/** A bill that burns from its rim inwards as `burn(0..1)` rises, and un-burns as it falls again. */
export function buildBill(width: number, seed: number, texture?: Texture) {
  const map = texture ?? drawBill();
  const geometry = new PlaneGeometry(width, (width * H) / W);
  const material = new ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: DoubleSide, uniforms: { uMap: { value: map }, uBurn: { value: 0 }, uSeed: { value: seed } } });
  const mesh = new Mesh(geometry, material);
  return {
    mesh,
    burn(amount: number) {
      material.uniforms.uBurn!.value = amount;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      if (!texture) map.dispose();
    },
  };
}

/** The giant bill the hand rests on, and the smaller ones that fall around it. */
export function buildMoney(smallCount: number) {
  const root = new Group();
  root.name = 'money';
  const big = buildBill(7, 1);
  big.mesh.position.set(0, 1.9, 0);
  root.add(big.mesh);
  const small = Array.from({ length: smallCount }, (_, i) => {
    const bill = buildBill(1.6, 3 + i * 7.3);
    root.add(bill.mesh);
    return { bill, phase: i / smallCount, x: ((i * 37) % 11) / 11 * 9 - 4.5, z: -1 - ((i * 53) % 7) * 0.5 };
  });
  return {
    root,
    update(t: number, time: number) {
      const burn = Math.min(1, Math.max(0, (t - 0.25) / 0.5));
      big.burn(burn);
      for (const s of small) {
        const fall = (s.phase + t * 1.5 + time * 0.03) % 1;
        s.bill.mesh.position.set(s.x, 6.5 - fall * 8, s.z);
        s.bill.mesh.rotation.set(fall * 3 + s.phase * 6, fall * 2, s.phase * 4);
        s.bill.burn(burn);
      }
    },
    dispose() {
      big.dispose();
      for (const s of small) s.bill.dispose();
      root.clear();
    },
  };
}
