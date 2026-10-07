import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  type Object3D,
} from 'three';

import type { StageContext } from '../../stage-context';

export type HandPoseParams = {
  rise: number;
  drop: number;
  glow: number;
  idleSway: number;
  follow?: { x: number; y: number; z: number };
};

export type HandSubject = {
  group: Group;
  wristToTipLength: number;
  pose: (params: HandViewportPose) => void;
};

/** Wrist to index tip for the primitive stand-in hand. */
export const PRIMITIVE_HAND_WRIST_TIP = 0.63;

export type HandViewportPose = HandPoseParams & {
  visibleHeight: number;
  dropViewportShare: number;
  wristToTipLength: number;
};

export function poseHandGroup(
  group: Group,
  spark: Object3D,
  { rise, drop, glow, idleSway, follow, visibleHeight, dropViewportShare, wristToTipLength }: HandViewportPose,
): void {
  const riseEased = 1 - (1 - rise) ** 2;
  const sinkY = ((1 - riseEased) + drop ** 2) * dropViewportShare * visibleHeight;
  if (follow) {
    group.position.set(follow.x + idleSway * 0.02, follow.y - sinkY, follow.z);
  } else {
    group.position.set(idleSway * 0.02, -sinkY, 0);
  }
  const scale = (visibleHeight * 0.5) / Math.max(wristToTipLength, 1e-6);
  group.scale.setScalar(scale);
  const s = 1 + glow * 1.5;
  spark.scale.set(s, s, s);
}

export function buildHandSubject(ctx: StageContext): HandSubject {
  const { palette, tracker } = ctx;
  const clay = tracker.track(
    new MeshStandardMaterial({ color: palette.paper, roughness: 0.85 }),
  );
  const knit = tracker.track(
    new MeshStandardMaterial({ color: palette.accent, roughness: 0.95 }),
  );
  const glow = tracker.track(
    new MeshStandardMaterial({
      color: palette.paper,
      emissive: palette.paper,
      emissiveIntensity: 0.6,
    }),
  );

  const palm = new Mesh(tracker.track(new BoxGeometry(0.38, 0.12, 0.52)), clay);
  const index = new Mesh(tracker.track(new BoxGeometry(0.08, 0.42, 0.08)), clay);
  index.position.set(0.14, 0.26, 0.02);
  const spark = new Mesh(tracker.track(new SphereGeometry(0.05, 12, 8)), glow);
  spark.position.set(0.14, 0.48, 0.02);

  const curl = (x: number): Mesh => {
    const finger = new Mesh(tracker.track(new BoxGeometry(0.07, 0.18, 0.07)), clay);
    finger.position.set(x, 0.04, -0.06);
    finger.rotation.x = 1.2;
    return finger;
  };

  const sleeve = new Mesh(
    tracker.track(new CylinderGeometry(0.14, 0.18, 1.6, 12)),
    knit,
  );
  sleeve.position.set(0, -0.55, 0);

  const hand = new Group();
  hand.add(palm, index, curl(-0.12), curl(0), curl(-0.24), sleeve, spark);

  const group = new Group();
  group.name = 'hand';
  group.userData.pickId = 'hand';
  group.add(hand);

  return {
    group,
    wristToTipLength: PRIMITIVE_HAND_WRIST_TIP,
    pose(params) {
      poseHandGroup(group, spark, params);
    },
  };
}