import {
  Bone,
  Group,
  Matrix4,
  Object3D,
  Quaternion,
  SkinnedMesh,
  Vector3,
} from 'three';

const FINGERS = { Index: 0.45, Middle: 1, Ring: 1.05, Little: 1.1, Thumb: 0.8 } as const;
const AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)];
// A small probe finds the hinge. The full curl angle overshoots, so it picks a twist instead of a fist.
const BEND_PROBE = 0.2;

export const GATE_INDEX_ANGLES = [0.08, 0.06] as const;
export const CURL_JOINT_ANGLES = [1.45, 1.6, 0.9] as const;

export type HandCurlPreset = 'gate' | 'player';

type Joint = {
  joint: Bone;
  rest: Quaternion;
  axis: Vector3;
  angle: number;
  weight: number;
  phase: number;
};

export type HandCurlRig = {
  pose: (curl: number, time: number) => void;
  wristReach: number;
  /** Wrist–index tip after preset bends (curl tests). */
  handLength: number;
  /** Wrist–index tip before bends; Port `size` for scale and sleeve. */
  layoutScaleLength: number;
  /** Rest-pose frame (before bends), unit vectors in the model's world space. */
  along: Vector3;
  back: Vector3;
};

export type HandFrame = Pick<HandCurlRig, 'along' | 'back'>;

function tipPos(bone: (name: string) => Bone | undefined, name: string): Vector3 {
  const joint = bone(name);
  if (!joint) return new Vector3();
  const out = new Vector3();
  joint.getWorldPosition(out);
  return out;
}

/** Fingers along +y, back of the hand toward +z, origin at the middle knuckle (Port `player.js`).
 * Pass the rig's rest `frame`: measured after the curl bends, the frame tips toward the palm. */
export function pivotHandAtMiddleKnuckle(model: Object3D, frame?: HandFrame): Group {
  model.updateMatrixWorld(true);
  const bone = (name: string) => model.getObjectByName(`${name}_R`) as Bone | undefined;
  let along = frame?.along;
  let back = frame?.back;
  if (!along || !back) {
    along = tipPos(bone, 'Index_Tip').sub(tipPos(bone, 'Wrist')).normalize();
    const across = tipPos(bone, 'Index_Metacarpal').sub(tipPos(bone, 'Little_Metacarpal')).normalize();
    back = new Vector3().crossVectors(across, along).normalize();
  }
  const side = new Vector3().crossVectors(along, back);
  const basis = new Matrix4().makeBasis(side, along, back).transpose();

  const orient = new Group();
  orient.quaternion.setFromRotationMatrix(basis);
  orient.add(model);
  orient.updateMatrixWorld(true);
  const knuckle = tipPos(bone, 'Middle_Proximal');
  model.position.sub(orient.worldToLocal(knuckle.clone()));
  return orient;
}

export function buildHandCurlRig(
  model: Object3D,
  preset: HandCurlPreset = 'player',
): HandCurlRig | null {
  const bone = (name: string) => model.getObjectByName(`${name}_R`) as Bone | undefined;
  if (!bone('Wrist')) return null;

  model.updateMatrixWorld(true);
  const along = tipPos(bone, 'Index_Tip').sub(tipPos(bone, 'Wrist')).normalize();
  const across = tipPos(bone, 'Index_Metacarpal').sub(tipPos(bone, 'Little_Metacarpal')).normalize();
  const back = new Vector3().crossVectors(across, along).normalize();
  const palm = back.clone().negate();
  const layoutScaleLength = tipPos(bone, 'Index_Tip').distanceTo(tipPos(bone, 'Wrist'));
  const knuckle = tipPos(bone, 'Middle_Proximal');
  const middleTip = tipPos(bone, 'Middle_Tip');
  const wristReach =
    middleTip.clone().sub(knuckle).dot(along) / Math.max(layoutScaleLength, 0.001);

  const joints: Joint[] = [];
  const spin = new Quaternion();

  const bend = (
    finger: string,
    names: string[],
    angles: number[],
    toward: Vector3,
    weights?: Partial<Record<string, number>>,
  ) => {
    names.forEach((name, i) => {
      const joint = bone(`${finger}_${name}`);
      if (!joint) return;
      const rest = joint.quaternion.clone();
      const before = tipPos(bone, `${finger}_Tip`);
      let best = { axis: AXES[0], sign: 1, score: Number.NEGATIVE_INFINITY };
      for (const axis of AXES) {
        for (const sign of [1, -1]) {
          joint.quaternion.copy(rest);
          joint.rotateOnAxis(axis, sign * BEND_PROBE);
          model.updateMatrixWorld(true);
          const delta = tipPos(bone, `${finger}_Tip`).sub(before);
          // A twist also moves the tip. Prefer the hinge: toward the palm, not across the hand.
          const score = delta.dot(toward) - Math.abs(delta.dot(across));
          if (score > best.score) best = { axis, sign, score };
        }
      }
      joint.quaternion.copy(rest);
      const angle = best.sign * angles[i];
      joint.rotateOnAxis(best.axis, angle);
      model.updateMatrixWorld(true);
      const weight = weights?.[finger] ?? FINGERS[finger as keyof typeof FINGERS] ?? 1;
      joints.push({
        joint,
        rest,
        axis: best.axis.clone(),
        angle,
        weight,
        phase: joints.length * 0.9,
      });
    });
  };

  if (preset === 'gate') {
    for (const finger of ['Middle', 'Ring', 'Little']) {
      bend(finger, ['Proximal', 'Intermediate', 'Distal'], [...CURL_JOINT_ANGLES], palm);
    }
    bend('Index', ['Proximal', 'Intermediate'], [...GATE_INDEX_ANGLES], palm);
    const toMiddle = tipPos(bone, 'Middle_Intermediate').sub(tipPos(bone, 'Thumb_Tip')).normalize();
    bend('Thumb', ['Metacarpal', 'Proximal', 'Distal'], [0.3, 0.45, 0.5], toMiddle);
    const handLength = tipPos(bone, 'Index_Tip').distanceTo(tipPos(bone, 'Wrist'));
    const baked = joints.map(({ joint }) => joint.quaternion.clone());
    return {
      wristReach,
      handLength,
      layoutScaleLength,
      along,
      back,
      pose(_curl, time) {
        joints.forEach(({ joint, axis, phase }, i) => {
          const wiggle = Math.sin(time * 2.1 + phase) * 0.03;
          joint.quaternion.copy(baked[i]).multiply(spin.setFromAxisAngle(axis, wiggle));
        });
      },
    };
  }

  for (const finger of ['Index', 'Middle', 'Ring', 'Little']) {
    bend(finger, ['Proximal', 'Intermediate', 'Distal'], [...CURL_JOINT_ANGLES], palm);
  }
  const toMiddle = tipPos(bone, 'Middle_Intermediate').sub(tipPos(bone, 'Thumb_Tip')).normalize();
  bend('Thumb', ['Metacarpal', 'Proximal', 'Distal'], [0.3, 0.45, 0.5], toMiddle);
  const handLength = tipPos(bone, 'Index_Tip').distanceTo(tipPos(bone, 'Wrist'));

  return {
    wristReach,
    handLength,
    layoutScaleLength,
    along,
    back,
    pose(curl, time) {
      for (const { joint, rest, axis, angle, weight, phase } of joints) {
        const amount = Math.max(
          curl * weight + Math.sin(time * 2.1 + phase) * 0.03 * Math.min(weight, 1),
          0,
        );
        joint.quaternion.copy(rest).multiply(spin.setFromAxisAngle(axis, angle * amount));
      }
    },
  };
}

export function skinnedMeshes(root: Object3D): SkinnedMesh[] {
  const out: SkinnedMesh[] = [];
  root.traverse((node) => {
    const mesh = node as SkinnedMesh;
    if (mesh.isSkinnedMesh) out.push(mesh);
  });
  return out;
}