import { AnimationMixer, Group, Quaternion, Vector3, type AnimationAction, type Bone, type Material, type Mesh, type Object3D } from 'three';

import { disposeTree } from '@long18/engine-world/props/dispose-tree';
import { createZeroLoader, zeroUrl } from '@long18/engine-world/zero/zero-assets';

/**
 * A rigged Zero model placed exactly as in Zero's own scene (no fitting or turning), its clip scrubbed by `progress(p)`
 * the way the original page does (`action.time = duration * p`, `seconds` overriding the clip's own length, clamped at its end).
 * `material(mesh)` gives each mesh its material.
 */
/* Zero's finger idle (`_applyFingerIdle` of the original page): amplitude 7e-4 rad x (1, 0.6, 0.35) by joint, 0.5 Hz plus 5% per finger. */
const IDLE_AMP = 7e-4;
const JOINT_AMP: Record<number, number> = { 1: 1, 2: 0.6, 3: 0.35 };
const FINGERS = ['index', 'middle', 'ring', 'pinky', 'thumb'];
const X_AXIS = new Vector3(1, 0, 0);
type FingerBone = { bone: Bone; rest: Quaternion | null; amp: number; phase: number; freq: number };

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
  const fingers: FingerBone[] = [];
  const turn = new Quaternion();
  let idleTime = 0;
  let idleWeight = 0;
  let lastP = 0;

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
    const tracked = new Set((clip?.tracks ?? []).map((tr) => tr.name.replace(/\.(quaternion|position|scale)$/, '')));
    gltf.scene.traverse((o) => {
      const bone = o as Bone;
      if (!bone.isBone) return;
      const name = bone.name.toLowerCase();
      const f = FINGERS.findIndex((k) => name.includes(k));
      if (f < 0) return;
      const joint = Number(name.match(/0([123])/)?.[1] ?? 1);
      const animated = tracked.has(bone.name);
      fingers.push({ bone, rest: animated ? null : bone.quaternion.clone(), amp: IDLE_AMP * (JOINT_AMP[joint] ?? 0.5), phase: f * 1.3 + joint * 0.4, freq: 0.5 * (1 + f * 0.05) });
    });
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
    /** Per frame after `progress`: the fingers breathe while the scroll stands still and settle while it moves (rate 3). */
    idle(dt: number) {
      if (!mixer || fingers.length === 0) return;
      const target = Math.abs(pending - lastP) > 1e-5 ? 0 : 1;
      lastP = pending;
      idleWeight += (target - idleWeight) * (1 - Math.exp(-3 * Math.max(dt, 0)));
      idleTime += dt;
      mixer.update(0); // back to the scrubbed pose before the wiggle is applied again
      if (idleWeight < 1e-3) return;
      const s = idleTime * Math.PI * 2;
      for (const f of fingers) {
        turn.setFromAxisAngle(X_AXIS, Math.sin(s * f.freq + f.phase) * f.amp * idleWeight);
        if (f.rest) f.bone.quaternion.copy(f.rest).multiply(turn);
        else f.bone.quaternion.multiply(turn);
      }
    },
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
