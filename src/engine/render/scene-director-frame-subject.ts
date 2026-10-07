import {
  DEFAULT_DESIGN_ASPECT,
  DEFAULT_DESIGN_FOV,
} from '../camera/camera-config';
import { SUBJECT_SLOT_BY_STAGE } from '../camera/subject-slot-config';
import { viewFor } from '../stages/stage-registry';
import type { StageCamera } from '../stages/stage-view';
import type { SubjectFrameDistance } from '../stages/stage-context';
import type { DirectorCameraState } from './scene-director-camera';

const DEFAULT_FRAMED_CAMERA: StageCamera = {
  path: [
    { t: 0, position: [0, 0, 5], target: [0, 0, 0] },
    { t: 1, position: [0, 0, 4.4], target: [0, 0, 0] },
  ],
  designAspect: DEFAULT_DESIGN_ASPECT,
  designFov: DEFAULT_DESIGN_FOV,
};

export function resolveStageCamera(stageId: string | null): StageCamera {
  if (!stageId) return DEFAULT_FRAMED_CAMERA;
  return viewFor(stageId)?.camera ?? DEFAULT_FRAMED_CAMERA;
}

export function stageFramesSubject(stageId: string | null): boolean {
  if (!stageId) return true;
  if (resolveStageCamera(stageId).frameSubject === false) return false;
  return stageId in SUBJECT_SLOT_BY_STAGE;
}

export function subjectRadiusForStage(state: DirectorCameraState, stageId: string | null): number {
  if (!stageId) return 1;
  const override = resolveStageCamera(stageId).subjectRadius;
  if (override != null && override > 0) return override;
  return state.subjectRadii.get(stageId) ?? 1;
}

export function publishSubjectFrameDistance(
  stageId: string | null,
  distance: number,
  map: ReadonlyMap<string, SubjectFrameDistance>,
): void {
  if (!stageId) return;
  const ref = map.get(stageId);
  if (ref) ref.value = distance;
}