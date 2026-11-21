import { AnimationMixer, Group, Vector3, type AnimationAction, type Material, type Mesh, type Object3D } from 'three';

import { disposeTree } from '../props/dispose-tree';
import { createZeroLoader, zeroUrl } from './zero-assets';

/**
 * A rigged Zero model placed exactly as in Zero's own scene (no fitting or turning), its clip scrubbed by `progress(p)`
 * the way the original page does (`action.time = duration * p`, `seconds` overriding the clip's own length, clamped at its end).
 * `material(mesh)` gives each mesh its material.
 */
export function buildZeroRig(file: string, material: (mesh: Mesh) => Material, seconds?: number) {
  const root = new Group();
  root.name = `zero-rig-${file}`;
  const zero = createZeroLoader();
  let mixer: AnimationMixer | null = null;
  let action: AnimationAction | null = null;
  let duration = 0;
  let pending = 0;
  let alive = true;
  let scene: Object3D | null = null;

  const progress = (p: number) => {
    pending = p;
    if (!mixer || !action) return;
    action.time = Math.min(duration, (seconds ?? duration) * Math.max(0, p));
    mixer.update(0);
  };

  zero.loader.load(zeroUrl(`models/${file}`), (gltf) => {
    if (!alive) return disposeTree(gltf.scene);
    gltf.scene.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      mesh.material = material(mesh);
      mesh.frustumCulled = false; // skinned bounds sit at the bind pose, far from the animated hand
    });
    const clip = gltf.animations[0];
    if (clip) {
      duration = clip.duration;
      mixer = new AnimationMixer(gltf.scene);
      action = mixer.clipAction(clip);
      action.play();
      action.paused = true;
    }
    scene = gltf.scene;
    root.add(gltf.scene);
    progress(pending);
  });

  return {
    root,
    progress,
    /** World position of a named node (a bone), or false before the model has arrived. */
    worldOf(name: string, out: Vector3): boolean {
      const node = scene?.getObjectByName(name);
      if (!node) return false;
      node.getWorldPosition(out);
      return true;
    },
    dispose() {
      alive = false;
      zero.dispose();
      disposeTree(root);
    },
  };
}
