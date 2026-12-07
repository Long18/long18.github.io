import { BufferGeometry, DoubleSide, Float32BufferAttribute, Group, Mesh, ShaderMaterial, SRGBColorSpace, TextureLoader, Vector2, type Texture } from 'three';

import { zeroUrl } from '@long18/engine-world/zero/zero-assets';
import { loadZeroAtlas } from '@long18/engine-world/zero/zero-ktx2';
import { SHRED_FRAG, SHRED_VERT } from '@long18/engine-world/sets/stack/stack-shred-shader';

/* Zero's sixteen certificates (table `Zx` of the original page): position, rotation, scale, in Zero's stage-3 scene. */
const CERTS = [
  [0.6, -0.4, 6, 3.44, -0.2, 0.1, 0.85], [0.7, 0.85, 9.5, 2.64, 0.4, -0.3, 0.8], [-0.6, -0.7, 13.5, 3.74, -0.7, 0.5, 0.82],
  [1, -0.35, 8, 2.84, 0.8, -0.6, 0.88], [-0.85, 0.55, 15.5, 3.84, -0.5, 0.4, 0.78], [0.4, -1.05, 11, 2.34, 0.3, -0.2, 0.83],
  [-0.35, 0.75, 18, 3.54, 0.6, -0.5, 0.8], [0.75, 0.3, 12.5, 2.54, -0.4, 0.7, 0.86], [-1.05, -0.3, 7.5, 3.2, 0.6, -0.4, 0.76],
  [0.3, 1.1, 14.5, 2.9, -0.8, 0.3, 0.84], [-0.4, -1.2, 9, 3.6, 0.3, 0.6, 0.79], [1.1, 0.6, 17, 2.5, -0.6, -0.5, 0.87],
  [0.07, -0.55, 20, 3.3, 0.9, 0.2, 0.81], [-1.2, 0.2, 10.5, 2.7, -0.3, 0.8, 0.75], [0.55, 0.7, 21.5, 3.5, -0.4, -0.7, 0.83],
  [-0.75, -0.9, 18.5, 2.8, 0.7, 0.4, 0.77],
] as const;
/** Cells of `board-certificates.ktx2` (2048 space, y from the top). */
const CELLS = [[0, 0], [658, 0], [1316, 0], [0, 512], [0, 1024], [0, 1536], [658, 1536], [1316, 1536]] as const;

/** Zero's `Cx`: ten separate horizontal strips (each its own rows of vertices) so each can fall on its own. */
function stripGeometry(width = 1.4, height = 1, strips = 10, segs = 32): BufferGeometry {
  const g = new BufferGeometry();
  const step = height / strips;
  const cols = segs + 1;
  const perStrip = cols * 2;
  const n = strips * perStrip;
  const pos = new Float32Array(n * 3);
  const uv = new Float32Array(n * 2);
  const nor = new Float32Array(n * 3);
  const idx = new Float32Array(n);
  const index: number[] = [];
  for (let s = 0; s < strips; s += 1) {
    const y0 = s * step - height / 2;
    const y1 = (s + 1) * step - height / 2;
    const base = s * perStrip;
    for (let c = 0; c < cols; c += 1) {
      const u = c / segs;
      const x = u * width - width / 2;
      const v = base + c * 2;
      pos.set([x, y0, 0, x, y1, 0], v * 3);
      uv.set([u, s / strips, u, (s + 1) / strips], v * 2);
      nor.set([0, 0, 1, 0, 0, 1], v * 3);
      idx[v] = s;
      idx[v + 1] = s;
    }
    for (let c = 0; c < segs; c += 1) {
      const a = base + c * 2;
      const b = a + 2;
      index.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
  g.setAttribute('aStripIndex', new Float32BufferAttribute(idx, 1));
  g.setIndex(index);
  return g;
}

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const hv = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));

/** The certificates: they fade in at t 0.385, drift from their spread towards the tunnel and tear into strips from t 0.45. */
export function buildCertificates() {
  const root = new Group();
  root.name = 'zero-certificates';
  const geometry = stripGeometry();
  const matcap = new TextureLoader().load(zeroUrl('textures/matcap-certificate.webp'));
  matcap.colorSpace = SRGBColorSpace;
  const items = CERTS.map((c, i) => {
    const [x, y, w, h] = [...CELLS[i % CELLS.length]!, 658, 512];
    const seed = Math.random();
    const material = new ShaderMaterial({
      vertexShader: SHRED_VERT,
      fragmentShader: SHRED_FRAG,
      transparent: true,
      side: DoubleSide,
      uniforms: {
        uTexture: { value: null as Texture | null },
        uMatcap: { value: matcap },
        uShredProgress: { value: 0 },
        uNumStrips: { value: 10 },
        uWaviness: { value: 0.015 + Math.random() * 0.01 },
        uTime: { value: 0 },
        uSeed: { value: seed },
        uOpacity: { value: 0 },
        uMatcapStrength: { value: 1 },
        uBrightness: { value: 1 },
        uTexOffset: { value: new Vector2(x / 2048, 1 - (y + h) / 2048) },
        uTexScale: { value: new Vector2(w / 2048, h / 2048) },
      },
    });
    const mesh = new Mesh(geometry, material);
    mesh.frustumCulled = false;
    mesh.scale.setScalar(c[6]);
    root.add(mesh);
    return { c, mesh, material, seed };
  });
  let atlas: Texture | null = null;
  let alive = true;
  void loadZeroAtlas('board-certificates')
    .then((tex) => {
      if (!alive) return tex.dispose();
      atlas = tex;
      for (const it of items) it.material.uniforms.uTexture!.value = tex;
    })
    .catch(() => {});
  return {
    root,
    update(t: number, time: number) {
      const k = ease(hv(t, 0.2, 0.95));
      const opacity = hv(t, 0.385, 0.455);
      const shred = hv(t, 0.45, 0.9) * 2.5;
      root.visible = opacity > 0.001;
      for (const it of items) {
        const [x, y, z, rx, ry, rz] = it.c;
        // spread (x 0.95) to tunnel (x 0.85) positions, with Zero's converge wobble
        it.mesh.position.set(x * (0.95 + (0.85 - 0.95) * k), y * (0.95 + (0.85 - 0.95) * k), z);
        const w = k * 2;
        it.mesh.rotation.set(rx + Math.sin(it.seed * 6.283 + k * 4) * w, ry + Math.cos(it.seed * 4.1 + k * 3.5) * w, rz + Math.sin(it.seed * 3.7 + k * 5) * w * 0.6);
        const u = it.material.uniforms;
        u.uOpacity!.value = opacity;
        u.uShredProgress!.value = shred;
        u.uTime!.value = time;
      }
    },
    dispose() {
      alive = false;
      geometry.dispose();
      matcap.dispose();
      atlas?.dispose();
      for (const it of items) it.material.dispose();
    },
  };
}
