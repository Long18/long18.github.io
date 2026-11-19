import { DoubleSide, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type Texture } from 'three';

/*
 * The six newspaper clippings of `leather-money-shreds.ktx2` (a quote and its speaker each), as fractions of the sheet measured
 * from its top-left; read off a render of the sheet, so close rather than exact.
 */
const COLS = [0, 0.24, 0.48] as const;
const CLIPS = [
  ...COLS.map((u) => ({ u0: u, v0: 0.06, u1: u + 0.235, v1: 0.4 })),
  ...COLS.map((u) => ({ u0: u, v0: 0.57, u1: u + 0.235, v1: 0.9 })),
];

/** Clippings that float in once the money has burned, tumbling slowly; `show(0..1)` fades them in. */
export function buildClippings() {
  const root = new Group();
  root.name = 'clippings';
  root.visible = false;
  const material = new MeshBasicMaterial({ transparent: true, opacity: 0, side: DoubleSide, depthWrite: false, fog: false });
  const items = CLIPS.map((c, i) => {
    const geometry = new PlaneGeometry(2.1, (2.1 * (c.v1 - c.v0)) / (c.u1 - c.u0));
    // PlaneGeometry lists its corners top-left, top-right, bottom-left, bottom-right; the sheet's v runs up from the bottom.
    geometry.setAttribute('uv', new Float32BufferAttribute([c.u0, 1 - c.v0, c.u1, 1 - c.v0, c.u0, 1 - c.v1, c.u1, 1 - c.v1], 2));
    const mesh = new Mesh(geometry, material);
    root.add(mesh);
    return { mesh, geometry, x: ((i * 5) % 7) * 1.6 - 4.8, y: 1.2 + ((i * 3) % 5) * 0.9, z: -2 + (i % 3) * 1.4, spin: 0.15 + i * 0.05 };
  });
  return {
    root,
    ready(map: Texture) {
      material.map = map;
      material.needsUpdate = true;
    },
    show(amount: number) {
      material.opacity = amount;
      root.visible = amount > 0.01;
    },
    update(time: number) {
      for (const it of items) {
        it.mesh.position.set(it.x + Math.sin(time * 0.3 + it.spin * 9) * 0.3, it.y + Math.sin(time * 0.4 + it.x) * 0.2, it.z);
        it.mesh.rotation.set(Math.sin(time * it.spin) * 0.4, Math.cos(time * it.spin) * 0.5, Math.sin(time * 0.2 + it.x) * 0.25);
      }
    },
    dispose() {
      for (const it of items) it.geometry.dispose();
      material.dispose();
      root.clear();
    },
  };
}
