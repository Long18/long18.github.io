import { Group, MeshBasicMaterial, Vector2, type CompressedTexture, type Texture } from 'three';

import { loadZeroAtlas } from '@long18/engine-world/zero/zero-ktx2';
import { buildZeroRig } from '@long18/engine-world/zero/zero-rig';

/** `human_hands.ktx2` is a 4x4 grid of 1024 px cells; Zero addresses cell (c, r) with offset (c/4, 1 - r/4) and repeat (1/4, -1/4). */
export function atlasCell(tex: Texture, c: number, r: number) {
  tex.repeat.set(0.25, -0.25);
  tex.offset.set(c * 0.25, 1 - r * 0.25);
}

/** Where `p` sits among `keys`: the segment's first key and how far along it (0 before the first key, last key and 0 after). */
export function skinBlend(keys: readonly number[], p: number): [index: number, mix: number] {
  const last = keys.length - 1;
  if (p <= keys[0]!) return [0, 0];
  if (p >= keys[last]!) return [last, 0];
  let i = 0;
  while (i < last - 1 && p >= keys[i + 1]!) i += 1;
  return [i, (p - keys[i]!) / (keys[i + 1]! - keys[i]!)];
}

/* Zero's skin blend: the next cell is the same cell shifted in the atlas, mixed in by `uSkinMix`. */
const BLEND = `#ifdef USE_MAP
  diffuseColor *= mix(texture2D(map, vMapUv), texture2D(map, vMapUv + uSkinShift), uSkinMix);
#endif`;

/**
 * A human hand with Zero's baked skin: the clip is scrubbed by `progress(p)` and the skin cross-fades between `cells` as `p`
 * passes `keys`, as Zero's `_updateBlendMaterial` does. Cell (3,3) is the hand's alpha mask.
 */
export function buildSkinnedHand(file: string, keys: readonly number[], cells: readonly (readonly [number, number])[], seconds?: number) {
  const root = new Group();
  const skin = new MeshBasicMaterial({ transparent: true, toneMapped: false });
  const blend = { uSkinShift: { value: new Vector2() }, uSkinMix: { value: 0 } };
  skin.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, blend);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec2 uSkinShift;\nuniform float uSkinMix;')
      .replace('#include <map_fragment>', BLEND);
  };
  skin.customProgramCacheKey = () => 'zero-skin-blend';
  const rig = buildZeroRig(file, () => skin, seconds);
  root.add(rig.root);
  const owned: Texture[] = [];
  let atlas: CompressedTexture | null = null;
  let alive = true;
  let current = -1;
  const show = (k: number, mix: number) => {
    if (!skin.map) return;
    const next = cells[Math.min(k + 1, cells.length - 1)]!;
    const [c, r] = cells[k]!;
    blend.uSkinShift.value.set((next[0] - c) * 0.25, -(next[1] - r) * 0.25);
    blend.uSkinMix.value = mix;
    if (k === current) return;
    current = k;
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
    const [k, mix] = skinBlend(keys, p);
    show(k, mix);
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
