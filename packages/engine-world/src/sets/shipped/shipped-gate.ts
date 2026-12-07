import { DoubleSide, Group, MeshBasicMaterial, type Object3D, type PerspectiveCamera } from 'three';

import { buildZeroGrade } from '@long18/engine-world/zero/zero-grade';
import { buildZeroRig } from '@long18/engine-world/zero/zero-rig';
import { SCENE_COLOURS } from '@long18/styles/scene-palette';

const GATE_S = 3; // Zero's `Jb`
const LAG = 0.15; // Zero's `Qb`: the pane holds before it breaks
const ZERO_FOV = 35; // the shatter file has no camera; Zero renders it from (0, 0, 2) at fov 35

/**
 * Zero's gate 1 to 2 (`sx` of the original page), after a completed hold: the solid black pane of `stage2_glass-shatter.glb`
 * covers the frame and breaks away over 3 s (clip scrubbed at min(1.2 s, 1), s = (o - 0.15) / 0.85), while the red and black
 * of the hold lifts in the first 0.2 s (c = 1 - 15 o). The pane draws in the opaque pass with no depth, so the stage's
 * transparent hand stays in front of it, as Zero's hand holdout mask does.
 */
export function buildShippedGate(camera: Object3D | undefined) {
  const black = new MeshBasicMaterial({ color: SCENE_COLOURS.shippedGate, side: DoubleSide, depthTest: false, depthWrite: false, fog: false });
  const rig = buildZeroRig('stage2_glass-shatter.glb', (mesh) => {
    mesh.renderOrder = 10; // after the curtain and sky in the opaque pass
    return black;
  });
  const holder = new Group();
  holder.name = 'shipped-gate';
  holder.position.z = -2;
  holder.add(rig.root);
  holder.visible = false;
  camera?.add(holder);
  const grade = buildZeroGrade(camera);
  let elapsed = -1; // -1: no gate running
  let armed = false;
  return {
    /** Arms the gate: it plays when the stage next updates at its start (arriving from stage 1, not from stage 3). */
    arm(on: boolean) {
      armed = on;
      if (!on) {
        elapsed = -1;
        holder.visible = false;
        grade.hide();
      }
    },
    update(t: number, dt: number) {
      if (armed) {
        armed = false;
        if (t < 0.02) elapsed = 0;
      }
      if (elapsed < 0) return;
      elapsed += dt;
      const o = Math.min(elapsed / GATE_S, 1);
      const s = Math.max(0, (o - LAG) / (1 - LAG));
      rig.progress(Math.min(s * 1.2, 1));
      const c = Math.max(0, 1 - o * 15);
      grade.set(1 - c, 0.85 * c);
      // the file is framed for fov 35; widen the pane in x and y to fill the same share of this camera's view
      const cam = camera as PerspectiveCamera | undefined;
      const k = cam?.isPerspectiveCamera ? Math.tan((cam.fov * Math.PI) / 360) / Math.tan((ZERO_FOV * Math.PI) / 360) : 1;
      holder.scale.set(k, k, 1);
      holder.visible = o < 1;
      if (o >= 1) {
        elapsed = -1;
        grade.hide();
      }
    },
    dispose() {
      holder.removeFromParent();
      grade.dispose();
      rig.dispose();
      black.dispose();
    },
  };
}
