import { DoubleSide, Euler, Float32BufferAttribute, Group, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, PlaneGeometry, Quaternion, RepeatWrapping, TextureLoader, Vector2, type Object3D, type Texture } from 'three';

import { disposeTree } from '../../props/dispose-tree';
import { createZeroLoader, zeroUrl } from '../../zero/zero-assets';
import { loadZeroAtlas } from '../../zero/zero-ktx2';
import { SCENE_COLOURS } from '../../../../styles/scene-palette';

/* Zero's floating shards (stage 2), camera-local, from the original page: start/end positions and rotations, lerped by t. */
const U = [0.02, -0.06, 0.08, -0.04, 0.05, -0.08, 0.05];
const DZ = [0.4, -0.08, -0.15, -0.05, 0.2, -0.4, -0.18];
const R0 = [[0.1, -0.05, 0.15], [0.05, 0.12, -0.3], [-0.08, -0.1, 0.45], [0.12, 0.08, -0.2], [-0.05, -0.15, 0.55], [0.15, 0.05, -0.1], [-0.1, 0.12, 0.35]];
const R1 = [[0.25, 0.2, -0.4], [-0.15, -0.25, 0.5], [0.2, 0.15, -0.6], [-0.1, 0.3, 0.35], [0.18, -0.2, -0.45], [-0.2, 0.1, 0.65], [0.15, -0.15, -0.55]];
const BG_POS = [[-0.72, -0.28, -1.8], [0.64, -0.2, -2], [-0.95, -0.28, -2.2], [0.86, -0.42, -1.9], [-0.4, -0.04, -2.45], [0.36, -0.62, -2.3], [-0.6, -0.56, -1.7], [0.72, -0.06, -2.55], [0.06, -0.12, -2.65]];
const BG_SCALE = [1.65, 1.4, 1.9, 1.5, 1.25, 1.75, 1.35, 1.2, 1.1];
const BG_ROT = [[0.3, 0.4, 0.2], [-0.25, 0.5, -0.35], [0.45, -0.3, 0.6], [-0.2, 0.35, 0.35], [0.55, -0.2, -0.45], [-0.4, 0.1, 0.65], [0.35, -0.5, -0.55], [-0.3, 0.45, 0.25], [0.2, -0.35, -0.4]];

/** The stat cards printed on shards 1 to 6: rect in `shards-petals-coins.ktx2` (2048 space, y from the top), stored turned, height. */
const STATS = [
  { r: [0, 0, 856, 381], rot: false, h: 0.036 },
  { r: [881, 0, 860, 518], rot: false, h: 0.072 },
  { r: [1765, 0, 735, 283], rot: true, h: 0.0675 },
  { r: [0, 699, 1024, 363], rot: false, h: 0.08 },
  { r: [1042, 737, 952, 502], rot: false, h: 0.054 },
  { r: [563, 1073, 975, 370], rot: true, h: 0.096 },
] as const;

/** A plane showing one stat card; a turned card samples the sheet with (y, 1 - x), as Zero's shader does. */
function statPlane(s: (typeof STATS)[number], material: MeshBasicMaterial) {
  const [x, y, w, h] = s.r;
  const sw = s.rot ? h : w; // the stored rect is turned for `rot` cards
  const sh = s.rot ? w : h;
  const u0 = x / 2048;
  const u1 = (x + sw) / 2048;
  const vt = 1 - y / 2048;
  const vb = 1 - (y + sh) / 2048;
  const geometry = new PlaneGeometry(s.h * (w / h), s.h);
  const at = (a: number, b: number) => [u0 + a * (u1 - u0), vb + b * (vt - vb)];
  // corners: top-left, top-right, bottom-left, bottom-right
  const uv = s.rot ? [...at(1, 1), ...at(1, 0), ...at(0, 1), ...at(0, 0)] : [...at(0, 1), ...at(1, 1), ...at(0, 0), ...at(1, 0)];
  geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  const mesh = new Mesh(geometry, material);
  mesh.position.z = 0.02;
  mesh.renderOrder = 2;
  return mesh;
}

/** Zero's stage 2 shards: seven glass pieces rising past the camera with the stat cards, nine behind them. Child of the camera. */
export function buildShards() {
  const root = new Group();
  root.name = 'zero-shards';
  const zero = createZeroLoader();
  // Zero refracts the scene through the shards (uRefraction 0.25, uDispersion 0.15, frost_normal at 0.3, tiled 3x3);
  // three's transmission with dispersion and the same normal map stands in for that pass
  const frostNormal = new TextureLoader().load(zeroUrl('textures/frost_normal.webp'));
  frostNormal.wrapS = frostNormal.wrapT = RepeatWrapping;
  frostNormal.repeat.set(3, 3);
  const glass = new MeshPhysicalMaterial({ transmission: 0.86, thickness: 0.25, ior: 1.5, dispersion: 0.15, roughness: 0.04, metalness: 0, normalMap: frostNormal, normalScale: new Vector2(0.3, 0.3), specularIntensity: 1, clearcoat: 1, iridescence: 0.8, emissive: SCENE_COLOURS.shippedGlassGlow, emissiveIntensity: 0.06, side: DoubleSide }); // a little emissive and iridescence for Zero's bright, rainbow-edged faces
  const card = new MeshBasicMaterial({ transparent: true, depthTest: false, toneMapped: false });
  const fg: Object3D[] = [];
  const bg: Object3D[] = [];
  let sheet: Texture | null = null;
  let alive = true;
  zero.loader.load(zeroUrl('models/glass_shards.glb'), (gltf) => {
    if (!alive) return disposeTree(gltf.scene);
    gltf.scene.traverse((o) => {
      if ((o as Mesh).isMesh) (o as Mesh).material = glass;
    });
    for (let i = 0; i < 7; i += 1) {
      const node = gltf.scene.getObjectByName(`Shard_0${i + 1}`);
      if (!node) continue;
      node.scale.multiplyScalar(1.275);
      const stat = STATS[i];
      if (stat) node.add(statPlane(stat, card));
      fg[i] = node;
      root.add(node);
    }
    for (let i = 0; i < 9; i += 1) {
      const node = gltf.scene.getObjectByName(`BG_Shard_0${i + 1}`);
      if (!node) continue;
      node.scale.setScalar(BG_SCALE[i]!);
      bg[i] = node;
      root.add(node);
    }
  });
  void loadZeroAtlas('shards-petals-coins')
    .then((tex) => {
      if (!alive) return tex.dispose();
      sheet = tex;
      card.map = tex;
      card.needsUpdate = true;
    })
    .catch(() => {});
  const qa = new Quaternion();
  const qb = new Quaternion();
  const e = new Euler();
  return {
    root,
    update(t: number, time: number) {
      fg.forEach((n, i) => {
        if (!n) return;
        const wob = Math.sin(time * (0.15 + i * 0.05) * Math.PI * 2 + i) * 0.1;
        n.position.set(U[i]!, -0.66 - 0.22 * i + 2.64 * t, -0.8 + DZ[i]!);
        qa.setFromEuler(e.set(R0[i]![0]!, R0[i]![1]!, R0[i]![2]!));
        qb.setFromEuler(e.set(R1[i]![0]! + wob, R1[i]![1]!, R1[i]![2]!));
        n.quaternion.slerpQuaternions(qa, qb, t);
      });
      bg.forEach((n, i) => {
        if (!n) return;
        const s = i % 2 === 0 ? 1 : -1;
        const [x, y, z] = BG_POS[i]!;
        n.position.set(x!, y! - 0.792 + 1.584 * t, z!);
        const [a, b, c] = BG_ROT[i]!;
        n.rotation.set(a! + 0.25 * s * t, b! - 0.15 * t, c! + 0.25 * s * t);
      });
    },
    dispose() {
      alive = false;
      zero.dispose();
      glass.dispose();
      frostNormal.dispose();
      card.dispose();
      sheet?.dispose();
      disposeTree(root);
    },
  };
}
