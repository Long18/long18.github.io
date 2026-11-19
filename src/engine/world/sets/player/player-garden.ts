import { AdditiveBlending, CanvasTexture, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, NormalBlending, PlaneGeometry, Sprite, SpriteMaterial, type CompressedTexture } from 'three';

import { loadZeroAtlas } from '../../zero/zero-ktx2';

/** A rectangle of the garden atlas, in atlas fractions measured from the top-left, placed as a plane `width` x `height` world units. */
type Layer = { u0: number; v0: number; u1: number; v1: number; width: number; height: number; x: number; y: number; z: number; additive?: boolean };

/*
 * `garden-godrays.ktx2` (4096 x 2661) is a sheet of layers. Fractions measured from its top-left, read off a render of the sheet:
 * sky and lake panel u .58-1 v .01-.65; flower hill u .01-.43 v .05-.31; lake band u 0-.43 v .31-.51; grass u 0-.43 v .51-.71;
 * left column u .43-.49 v 0-.2; right column u .5-.57 v 0-.23; three god-ray strips below v .72 (not used yet).
 */
const LAYERS: readonly Layer[] = [
  { u0: 0.582, v0: 0.008, u1: 1, v1: 0.65, width: 84, height: 82, x: 0, y: 9.2, z: -34 }, // sky, clouds, far shore and lake
  { u0: 0, v0: 0.315, u1: 0.425, v1: 0.507, width: 44, height: 12.9, x: 0, y: 1.6, z: -26 }, // lake and its flowered bank
  { u0: 0.01, v0: 0.045, u1: 0.425, v1: 0.31, width: 30, height: 12.4, x: -11, y: 3.4, z: -20 }, // flower hill, left
  { u0: 0.425, v0: 0.045, u1: 0.01, v1: 0.31, width: 30, height: 12.4, x: 12, y: 3.4, z: -19 }, // the same hill mirrored, right
  { u0: 0.434, v0: 0.004, u1: 0.493, v1: 0.203, width: 3.1, height: 6.9, x: -7.5, y: 3.8, z: -17 }, // left column
  { u0: 0.5, v0: 0.004, u1: 0.571, v1: 0.233, width: 3.8, height: 8.6, x: 8.5, y: 4.4, z: -16 }, // right column
  { u0: 0, v0: 0.51, u1: 0.425, v1: 0.714, width: 20, height: 6.3, x: 0, y: -1.2, z: -9 }, // grass in front
  { u0: 0, v0: 0.722, u1: 0.322, v1: 1, width: 44, height: 24.7, x: 7, y: 8, z: -8, additive: true }, // god rays, white on black, added to the picture
];

function layerGeometry(l: Layer): PlaneGeometry {
  const g = new PlaneGeometry(l.width, l.height);
  // PlaneGeometry lists its corners top-left, top-right, bottom-left, bottom-right; the sheet's v runs up from the bottom.
  g.setAttribute('uv', new Float32BufferAttribute([l.u0, 1 - l.v0, l.u1, 1 - l.v0, l.u0, 1 - l.v1, l.u1, 1 - l.v1], 2));
  return g;
}

/** The garden behind the hands, built from the sheet's layers and faded in with `show(0..1)`; pink petals drift in front of it. */
export function buildPlayerGarden() {
  let texture: CompressedTexture | null = null;
  let alive = true;
  const mesh = new Group();
  mesh.visible = false;
  const materials = LAYERS.map((l) => new MeshBasicMaterial({ transparent: true, opacity: 0, fog: false, depthWrite: false, alphaTest: l.additive ? 0 : 0.02, blending: l.additive ? AdditiveBlending : NormalBlending }));
  const geometries = LAYERS.map(layerGeometry);
  LAYERS.forEach((l, i) => {
    const plane = new Mesh(geometries[i], materials[i]);
    plane.position.set(l.x, l.y, l.z);
    mesh.add(plane);
  });
  void loadZeroAtlas('garden-godrays')
    .then((tex) => {
      if (!alive) return tex.dispose();
      texture = tex;
      for (const m of materials) {
        m.map = tex;
        m.needsUpdate = true;
      }
    })
    .catch(() => {});
  // Pink petals drift down in front of the garden; they share its fade.
  const petalCanvas = document.createElement('canvas');
  petalCanvas.width = petalCanvas.height = 64;
  const pg = petalCanvas.getContext('2d');
  if (pg) {
    pg.fillStyle = '#f4a3c0';
    pg.beginPath();
    pg.ellipse(32, 32, 14, 26, 0.5, 0, Math.PI * 2);
    pg.fill();
  }
  const petalTex = new CanvasTexture(petalCanvas);
  const petals = new Group();
  const petalMats: SpriteMaterial[] = [];
  const drift = Array.from({ length: 36 }, (_, i) => {
    const mat = new SpriteMaterial({ map: petalTex, transparent: true, depthWrite: false, fog: false, opacity: 0 });
    petalMats.push(mat);
    const sprite = new Sprite(mat);
    sprite.scale.setScalar(0.18 + (i % 5) * 0.07);
    petals.add(sprite);
    return { sprite, x: ((i * 29) % 17) / 17 * 8 - 4, z: -2 + ((i * 13) % 9) * 0.5, phase: i / 36 };
  });
  mesh.add(petals);
  petals.position.set(1, 0, -1); // the petals fall in front of the garden, near the subject
  return {
    mesh,
    tick(time: number) {
      for (const d of drift) {
        const f = (d.phase + time * 0.04) % 1;
        d.sprite.position.set(d.x + Math.sin(time * 0.7 + d.phase * 9) * 0.5, 4.5 - f * 7, d.z);
        d.sprite.material.rotation = time * 0.8 + d.phase * 6;
      }
    },
    show(amount: number) {
      materials.forEach((m, i) => (m.opacity = LAYERS[i]?.additive ? amount * 0.75 : amount));
      for (const m of petalMats) m.opacity = amount;
      mesh.visible = amount > 0.01;
    },
    dispose() {
      alive = false;
      texture?.dispose();
      petalTex.dispose();
      for (const m of petalMats) m.dispose();
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
