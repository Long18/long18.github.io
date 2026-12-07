import { ACTOR_HEIGHT_PX, type ActorPose } from '@long18/engine-world/actors/actor-types';
import type { JellyPerson } from '@long18/engine-world/actors/build-jelly-person';
import { JELLY } from '@long18/engine-world/actors/jelly-kit';
import type { JointPose } from '@long18/engine-world/actors/joint-pose';

/** Arm reach from shoulder to hand, in actor heights. */
export const HAND_REACH = 2 * JELLY.arm.r + JELLY.arm.len;

/** Three-quarter turn toward the camera so both arms, both legs and the eyes read. */
export const TURN = 0.6;

/** Writes one pose into the person's group transforms (no allocation). Pose x/y map to world (x, -y). */
export function applyJointPose(person: JellyPerson, joint: JointPose, pose: ActorPose): void {
  person.root.visible = pose.opacity > 0;
  person.root.position.set(pose.x, -pose.y, 0);
  person.root.scale.setScalar(ACTOR_HEIGHT_PX * pose.scale);
  person.flip.scale.x = pose.facing;
  person.flip.rotation.y = -(pose.turn ?? TURN) * pose.facing;
  const widen = 1 / Math.sqrt(joint.squash);
  person.body.position.y = JELLY.hip + joint.bodyY;
  person.body.rotation.z = -joint.bodyTilt;
  person.body.scale.set(widen, joint.squash, widen);
  person.head.rotation.z = -joint.headTilt;
  person.armL.rotation.z = joint.armL;
  person.armR.rotation.z = joint.armR;
  person.legL.position.y = JELLY.hip + 0.02 + joint.bodyY;
  person.legR.position.y = person.legL.position.y;
  person.legL.rotation.z = joint.legL;
  person.legR.rotation.z = joint.legR;
}
