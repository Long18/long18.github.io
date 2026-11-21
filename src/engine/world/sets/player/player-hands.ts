import { Group, MeshBasicMaterial, MeshMatcapMaterial, SRGBColorSpace, TextureLoader, type CompressedTexture, type Texture } from 'three';

import { zeroUrl } from '../../zero/zero-assets';
import { loadZeroAtlas } from '../../zero/zero-ktx2';
import { buildZeroRig } from '../../zero/zero-rig';

/** `human_hands.ktx2` is a 4x4 grid of 1024 px cells; Zero addresses cell (c, r) with offset (c/4, 1 - r/4) and repeat (1/4, -1/4). */
function cell(tex: Texture, c: number, r: number) {
  tex.repeat.set(0.25, -0.25);
  tex.offset.set(c * 0.25, 1 - r * 0.25);
}

/* Stage 1 skin states: the human hand moves through cells (0..3, 0) at these clip progresses (frames 216, 340, 405, 435 of 557). */
const SKIN_KEYS = [0.3878, 0.6104, 0.7271, 0.781] as const;

/**
 * Stage 1's two hands as Zero draws them: the green hand (`fancy_hand_2.glb`, matcap) and the human hand (`human_hand_1.glb`,
 * baked skin from the atlas), both at their own positions in Zero's scene, scrubbed together by `progress(p)`.
 */
export function buildPlayerHands() {
  const root = new Group();
  root.name = 'zero-hands';
  const matcap = new TextureLoader().load(zeroUrl('textures/matcap-hand.webp'));
  matcap.colorSpace = SRGBColorSpace;
  const green = new MeshMatcapMaterial({ matcap, transparent: true, toneMapped: false });
  const skin = new MeshBasicMaterial({ transparent: true, toneMapped: false });
  const owned: Texture[] = [];
  let atlas: CompressedTexture | null = null;
  let alive = true;

  const fancy = buildZeroRig('fancy_hand_2.glb', () => green);
  const human = buildZeroRig('human_hand_1.glb', () => skin);
  root.add(fancy.root, human.root);

  void loadZeroAtlas('human_hands')
    .then((tex) => {
      if (!alive) return tex.dispose();
      atlas = tex;
      const alpha = tex.clone();
      cell(alpha, 3, 3); // the white hand silhouette with its radial falloff masks both hands
      const map = tex.clone();
      cell(map, 0, 0);
      const greenAlpha = alpha.clone();
      owned.push(alpha, map, greenAlpha);
      green.alphaMap = greenAlpha;
      skin.map = map;
      skin.alphaMap = alpha;
      green.needsUpdate = true;
      skin.needsUpdate = true;
    })
    .catch(() => {});

  return {
    root,
    fancy,
    progress(p: number) {
      fancy.progress(p);
      human.progress(p);
      // the nearest skin state (Zero cross-fades between them; this snaps at the midpoints)
      const map = skin.map;
      if (map) {
        let k = 0;
        for (let i = 1; i < SKIN_KEYS.length; i += 1) if (p >= (SKIN_KEYS[i - 1]! + SKIN_KEYS[i]!) / 2) k = i;
        cell(map, k, 0);
      }
    },
    dispose() {
      alive = false;
      fancy.dispose();
      human.dispose();
      for (const t of owned) t.dispose();
      atlas?.dispose();
      matcap.dispose();
      green.dispose();
      skin.dispose();
    },
  };
}
