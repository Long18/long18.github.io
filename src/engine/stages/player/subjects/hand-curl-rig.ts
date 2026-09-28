import {
  Bone,
  Object3D,
  Quaternion,
  SkinnedMesh,
  Vector3,
} from 'three';

const FINGERS = { Index: 0.45, Middle: 1, Ring: 1.05, Little: 1.1, Thumb: 0.8 } as const;
const AXES = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)];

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
  handLength: number;
};

function tipPos(bone: (name: string) => Bone | undefined, name: string): Vector3 {
  const joint = bone(name);
  if (!joint) return new Vector3();
  const out = new Vector3();
  joint.getWorldPosition(out);
  return out;
}

export function buildHandCurlRig(model: Object3D): HandCurlRig | null {
  const bone = (name: string) => model.getObjectByName(`${name}_R`) as Bone | undefined;
  if (!bone('Wrist')) return null;

  model.updateMatrixWorld(true);
  const along = tipPos(bone, 'Index_Tip').sub(tipPos(bone, 'Wrist')).normalize();
  const across = tipPos(bone, 'Index_Metacarpal').sub(tipPos(bone, 'Little_Metacarpal')).normalize();
  const back = new Vector3().crossVectors(across, along).normalize();
  const palm = back.clone().negate();
  const handLength = tipPos(bone, 'Index_Tip').distanceTo(tipPos(bone, 'Wrist'));

  const joints: Joint[] = [];
  const spin = new Quaternion();

  const bend = (finger: string, names: string[], angles: number[], toward: Vector3) => {
    names.forEach((name, i) => {
      const joint = bone(`${finger}_${name}`);
      if (!joint) return;
      const rest = joint.quaternion.clone();
      let best = { axis: AXES[0], gain: 0 };
      for (const axis of AXES) {
        const before = tipPos(bone, `${finger}_Tip`);
        joint.rotateOnAxis(axis, 0.2);
        model.updateMatrixWorld(true);
        const gain = tipPos(bone, `${finger}_Tip`).sub(before).dot(toward);
        joint.rotateOnAxis(axis, -0.2);
        model.updateMatrixWorld(true);
        if (Math.abs(gain) > Math.abs(best.gain)) best = { axis, gain };
      }
      const angle = Math.sign(best.gain) * angles[i];
      joint.rotateOnAxis(best.axis, angle);
      model.updateMatrixWorld(true);
      joints.push({
        joint,
        rest,
        axis: best.axis.clone(),
        angle,
        weight: FINGERS[finger as keyof typeof FINGERS] ?? 1,
        phase: joints.length * 0.9,
      });
    });
  };

  for (const finger of ['Index', 'Middle', 'Ring', 'Little']) {
    bend(finger, ['Proximal', 'Intermediate', 'Distal'], [1.45, 1.6, 0.9], palm);
  }
  const toMiddle = tipPos(bone, 'Middle_Intermediate').sub(tipPos(bone, 'Thumb_Tip')).normalize();
  bend('Thumb', ['Metacarpal', 'Proximal', 'Distal'], [0.3, 0.45, 0.5], toMiddle);

  let reach = 0.5;
  const middleKnuckle = bone('Middle_Proximal');
  const middleTip = bone('Middle_Tip');
  if (middleKnuckle && middleTip) {
    const knuckle = new Vector3();
    const tip = new Vector3();
    middleKnuckle.getWorldPosition(knuckle);
    middleTip.getWorldPosition(tip);
    reach = tip.sub(knuckle).dot(along) / Math.max(handLength, 0.001);
  }

  return {
    wristReach: reach,
    handLength,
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