import { Group, MeshMatcapMaterial, SRGBColorSpace, TextureLoader, type Texture } from 'three';

import { zeroUrl } from '@long18/engine-world/zero/zero-assets';
import { loadZeroAtlas } from '@long18/engine-world/zero/zero-ktx2';
import { buildZeroRig } from '@long18/engine-world/zero/zero-rig';
import { handRippleUniforms, patchHandRipple } from '@long18/engine-world/zero/zero-hand-ripple';
import { atlasCell, buildSkinnedHand } from '@long18/engine-world/zero/zero-skin';

/* Stage 1 skin states: the human hand moves through cells (0..3, 0) at these clip progresses (frames 216, 340, 405, 435 of 557). */
const SKIN_KEYS = [0.3878, 0.6104, 0.7271, 0.781] as const;
const SKIN_CELLS = [[0, 0], [1, 0], [2, 0], [3, 0]] as const;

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
  const fancy = buildZeroRig('fancy_hand_2.glb', () => green);
  const human = buildSkinnedHand('human_hand_1.glb', SKIN_KEYS, SKIN_CELLS);
  root.add(fancy.root, human.root);
  // Zero's hold ripple runs over both hands
  const ripple = handRippleUniforms();
  patchHandRipple(green, ripple, 'green');
  patchHandRipple(human.material, ripple, 'skin');
  let alpha: Texture | null = null;
  let alive = true;
  // the green hand fades out along its forearm through the same alpha cell
  void loadZeroAtlas('human_hands')
    .then((tex) => {
      if (!alive) return tex.dispose();
      atlasCell(tex, 3, 3);
      alpha = tex;
      green.alphaMap = tex;
      green.needsUpdate = true;
    })
    .catch(() => {});
  return {
    root,
    fancy,
    progress(p: number) {
      fancy.progress(p);
      human.progress(p);
    },
    /** Zero's hold ripple on both hands: intensity 0.4 + 0.6 hold (0 when no hold), the ring's clock and half-width. */
    ripple(intensity: number, time: number, hw: number, width: number, height: number) {
      ripple.uRippleIntensity.value = intensity;
      ripple.uRippleTime.value = time;
      ripple.uRippleHw.value = hw;
      ripple.uRippleResolution.value.set(width, height);
    },
    /** Zero's finger idle on both hands, after `progress`. */
    idle(dt: number) {
      fancy.idle(dt);
      human.rig.idle(dt);
    },
    dispose() {
      alive = false;
      fancy.dispose();
      human.dispose();
      alpha?.dispose();
      matcap.dispose();
      green.dispose();
    },
  };
}
