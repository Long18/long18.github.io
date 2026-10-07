import type { Object3D } from 'three';

import { SUBJECT_TOUCH_CONFIG } from './subject-touch-config';
import type { SubjectYawState } from './subject-touch-yaw';
import { resetSubjectYaw } from './subject-touch-yaw';

type LiftRest = { scale: number; y: number };

export function restLift(object: Object3D): LiftRest {
  const saved = object.userData.touchLiftRest as LiftRest | undefined;
  if (saved) return saved;
  const rest = { scale: object.scale.x, y: object.position.y };
  object.userData.touchLiftRest = rest;
  return rest;
}

export function restSubjectYaw(object: Object3D): number {
  const saved = object.userData.touchRestYaw as number | undefined;
  if (saved !== undefined) return saved;
  const rest = object.rotation.y;
  object.userData.touchRestYaw = rest;
  return rest;
}

export function applyHoverLift(object: Object3D | null, hover: boolean): void {
  if (!object) return;
  let rest = restLift(object);
  if (!Number.isFinite(rest.scale)) {
    delete object.userData.touchLiftRest;
    rest = restLift(object);
  }
  if (!Number.isFinite(rest.scale)) return;
  const y = hover ? SUBJECT_TOUCH_CONFIG.hoverLiftY : 0;
  const lift = hover ? SUBJECT_TOUCH_CONFIG.hoverLiftScale : 1;
  const nextScale = rest.scale * lift;
  if (!Number.isFinite(nextScale)) return;
  object.scale.setScalar(nextScale);
  object.position.y = rest.y + y;
}

export function applySubjectYaw(object: Object3D, yawState: SubjectYawState): void {
  object.rotation.y = restSubjectYaw(object) + yawState.offset;
}

export function releaseTouchVisuals(
  liftObject: Object3D | null,
  dragObject: Object3D | null,
  yawState: SubjectYawState,
): void {
  if (liftObject) applyHoverLift(liftObject, false);
  if (dragObject && dragObject !== liftObject) applyHoverLift(dragObject, false);
  if (dragObject) {
    resetSubjectYaw(yawState);
    dragObject.rotation.y = restSubjectYaw(dragObject);
  }
}