import {
  AnimationMixer,
  Box3,
  Group,
  MeshMatcapMaterial,
  SRGBColorSpace,
  TextureLoader,
  Quaternion,
  Vector3,
  type AnimationAction,
  type Bone,
  type Mesh,
} from 'three';

import { createZeroLoader, zeroUrl } from '../../zero/zero-assets';
import { disposeTree } from '../../props/dispose-tree';

const HAND_HEIGHT = 1.7; // world units, finger tips to wrist, at the end of the entry
/** Where the hand points at the end: up, leaning a little towards the camera, like Zero's hero. */
const REACH = new Vector3(-0.9, 0.45, 0.2).normalize();

/**
 * Zero's hero hand (`fancy_hand_2.glb`, matcap-shaded): its 18.6 s clip brings the forearm in and opens the hand.
 * `progress(p)` scrubs the clip, so scrolling back plays it backwards. Built empty and filled when the file arrives.
 */
export function buildPlayerHand() {
  const root = new Group();
  root.name = 'zero-hand';
  const zero = createZeroLoader();
  const matcap = new TextureLoader().load(zeroUrl('textures/matcap-hand.webp'));
  matcap.colorSpace = SRGBColorSpace;
  const material = new MeshMatcapMaterial({ matcap });
  const pivot = new Group();
  let mixer: AnimationMixer | null = null;
  let action: AnimationAction | null = null;
  let duration = 0;
  let pending = 0; // progress asked for before the file arrived
  let alive = true;

  zero.loader.load(zeroUrl('models/fancy_hand_2.glb'), (gltf) => {
    if (!alive) return disposeTree(gltf.scene);
    // A skinned mesh is culled by its bind-pose sphere, which is far from where the animation ends: never cull it.
    gltf.scene.traverse((o) => {
      const mesh = o as Mesh;
      if (mesh.isMesh) {
        mesh.material = material;
        mesh.frustumCulled = false;
      }
    });
    const clip = gltf.animations[0];
    duration = clip.duration;
    mixer = new AnimationMixer(gltf.scene);
    action = mixer.clipAction(clip);
    action.play();
    action.paused = true;
    // Fit by the hand's bones at the end pose (the skinned bounds three computes sit elsewhere for this rig).
    action.time = duration;
    mixer.update(0);
    gltf.scene.updateMatrixWorld(true);
    const box = new Box3();
    gltf.scene.traverse((o) => {
      if ((o as Bone).isBone && /palm|f_|thumb/.test(o.name)) box.expandByPoint(o.getWorldPosition(new Vector3()));
    });
    const size = box.getSize(new Vector3());
    const k = HAND_HEIGHT / Math.max(size.x, size.y, size.z);
    gltf.scene.scale.setScalar(k);
    gltf.scene.position.copy(box.getCenter(new Vector3()).multiplyScalar(-k));
    // The clip's own pose is arbitrary: turn the hand so forearm -> palm points along REACH, about its own centre.
    const at = (name: string) => gltf.scene.getObjectByName(name)?.getWorldPosition(new Vector3());
    const palm = at('DEF-palm02L');
    const fore = at('DEF-forearmL');
    if (palm && fore) pivot.quaternion.copy(new Quaternion().setFromUnitVectors(palm.sub(fore).normalize(), REACH));
    pivot.add(gltf.scene);
    root.add(pivot);
    progress(pending);
  });

  function progress(p: number) {
    pending = p;
    if (!mixer || !action) return;
    action.time = duration * Math.min(1, Math.max(0, p));
    mixer.update(0);
  }

  return {
    root,
    progress,
    dispose() {
      alive = false;
      zero.dispose();
      matcap.dispose();
      material.dispose();
      disposeTree(root);
    },
  };
}
