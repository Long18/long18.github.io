import { AnimationMixer, Box3, Group, MeshStandardMaterial, Vector3, type AnimationAction, type Bone, type Mesh } from 'three';

import { disposeTree } from '@long18/engine-world/props/dispose-tree';
import { createZeroLoader, zeroUrl } from '@long18/engine-world/zero/zero-assets';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';


/**
 * Zero's second hand (`human_hand_1.glb`) reaching in from the right in the garden. It is shaded with a plain skin tone for now:
 * its real skin is a 4096 px atlas (`human_hands.ktx2`) addressed by Zero's own shader, which is not ported yet.
 * `progress(p)` scrubs its clip, so scrolling back plays it backwards. Built empty and filled when the files arrive.
 */
export function buildHumanHand(file = 'human_hand_1.glb', size = 2.4) {
  const root = new Group();
  root.name = 'zero-human-hand';
  const zero = createZeroLoader();
  let mixer: AnimationMixer | null = null;
  let action: AnimationAction | null = null;
  let duration = 0;
  let pending = 0;
  let alive = true;
  const material = new MeshStandardMaterial({ color: SCENE_COLOURS.inkSkin, roughness: 0.6, metalness: 0 });

  const progress = (p: number) => {
    pending = p;
    if (!mixer || !action) return;
    action.time = duration * Math.min(1, Math.max(0, p));
    mixer.update(0);
  };

  zero.loader.load(zeroUrl(`models/${file}`), (gltf) => {
    if (!alive) return disposeTree(gltf.scene);
    gltf.scene.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) {
        mesh.material = material;
        mesh.frustumCulled = false;
      }
    });
    const clip = gltf.animations[0];
    if (clip) {
      duration = clip.duration;
      mixer = new AnimationMixer(gltf.scene);
      action = mixer.clipAction(clip);
      action.play();
      action.paused = true;
      action.time = duration;
      mixer.update(0);
    }
    gltf.scene.updateMatrixWorld(true);
    const box = new Box3();
    gltf.scene.traverse((o) => {
      if ((o as Bone).isBone) box.expandByPoint(o.getWorldPosition(new Vector3()));
    });
    const k = size / Math.max(...box.getSize(new Vector3()).toArray(), 0.001);
    gltf.scene.scale.setScalar(k);
    gltf.scene.position.copy(box.getCenter(new Vector3()).multiplyScalar(-k));
    root.add(gltf.scene);
    progress(pending);
  });

  return {
    root,
    progress,
    dispose() {
      alive = false;
      zero.dispose();
      material.dispose();
      disposeTree(root);
    },
  };
}
