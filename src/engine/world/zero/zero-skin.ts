import { Group, MeshBasicMaterial, type CompressedTexture, type Texture } from 'three';

import { loadZeroAtlas } from './zero-ktx2';
import { buildZeroRig } from './zero-rig';

/** `human_hands.ktx2` is a 4x4 grid of 1024 px cells; Zero addresses cell (c, r) with offset (c/4, 1 - r/4) and repeat (1/4, -1/4). */
export function atlasCell(tex: Texture, c: number, r: number) {
  tex.repeat.set(0.25, -0.25);
  tex.offset.set(c * 0.25, 1 - r * 0.25);
}

/**
 * A human hand with Zero's baked skin: the clip is scrubbed by `progress(p)` and the skin steps through `cells` as `p` passes
 * `keys` (Zero cross-fades between them; this snaps at the midpoints). Cell (3,3) is the hand's alpha mask.
 */
export function buildSkinnedHand(file: string, keys: readonly number[], cells: readonly (readonly [number, number])[], seconds?: number) {
  const root = new Group();
  const skin = new MeshBasicMaterial({ transparent: true, toneMapped: false });
  const rig = buildZeroRig(file, () => skin, seconds);
  root.add(rig.root);
  const owned: Texture[] = [];
  let atlas: CompressedTexture | null = null;
  let alive = true;
  let current = -1;
  const show = (k: number) => {
    if (k === current || !skin.map) return;
    current = k;
    const [c, r] = cells[k]!;
    atlasCell(skin.map, c, r);
  };
  let pending = 0;
  void loadZeroAtlas('human_hands')
    .then((tex) => {
      if (!alive) return tex.dispose();
      atlas = tex;
      const map = tex.clone();
      const alpha = tex.clone();
      atlasCell(alpha, 3, 3);
      owned.push(map, alpha);
      skin.map = map;
      skin.alphaMap = alpha;
      skin.needsUpdate = true;
      current = -1;
      progress(pending);
    })
    .catch(() => {});
  function progress(p: number) {
    pending = p;
    rig.progress(p);
    let k = 0;
    for (let i = 1; i < keys.length; i += 1) if (p >= (keys[i - 1]! + keys[i]!) / 2) k = i;
    show(k);
  }
  return {
    root,
    rig,
    /** The hand's skin material (stage 1 adds Zero's hold ripple to it). */
    material: skin,
    progress,
    /** Fades the whole hand (Zero fades stage 2's hand out over its last 15%). */
    opacity(o: number) {
      skin.opacity = o;
    },
    /** The atlas, shared with anything else that needs it (owned by this hand). */
    atlas: () => atlas,
    dispose() {
      alive = false;
      rig.dispose();
      for (const t of owned) t.dispose();
      atlas?.dispose();
      skin.dispose();
    },
  };
}
