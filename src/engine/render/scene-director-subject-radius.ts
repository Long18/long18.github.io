import type { Object3D, Scene } from 'three';

import { measureSubjectRadius } from '../camera/subject-radius';
import type { StageContext } from '../stages/stage-context';
import { viewFor } from '../stages/stage-registry';
import type { StageView, SubjectMeasure } from '../stages/stage-view';
import type { DirectorCameraState } from './scene-director-camera';
import { stageFramesSubject } from './scene-director-frame-subject';

function objectsFromSubject(measure: SubjectMeasure): Object3D[] {
  if ('isObject3D' in measure) return [measure];
  return [...measure];
}

export function registerDirectorSubjectRadius(
  state: DirectorCameraState,
  stageId: string,
  objects: readonly Object3D[],
): void {
  const root = objects[0];
  const extra = objects.slice(1);
  const radius =
    root !== undefined ? measureWithUnityRootScale(root, extra) : measureSubjectRadius(objects);
  state.subjectRadii.set(stageId, radius);
}

function measureWithUnityRootScale(root: Object3D, extra: readonly Object3D[]): number {
  const saved = root.scale.x;
  root.scale.setScalar(1);
  root.updateWorldMatrix(true, true);
  const radius = measureSubjectRadius(extra.length > 0 ? extra : [root]);
  root.scale.setScalar(saved);
  root.updateWorldMatrix(true, true);
  return radius;
}

function registerStageSubjectRadius(
  state: DirectorCameraState,
  stageId: string,
  root: Object3D,
  frontScene: Scene,
  view: StageView<StageContext> | undefined,
): void {
  if (!stageFramesSubject(stageId)) return;
  const measure = view?.subject?.();
  if (!measure) return;
  const front: Object3D[] = [];
  for (const child of frontScene.children) {
    if (child.userData.stageId === stageId) front.push(child);
  }
  const subjectObjects = objectsFromSubject(measure);
  if (subjectObjects.length === 0) return;
  state.subjectRadii.set(
    stageId,
    measureWithUnityRootScale(root, [...subjectObjects, ...front]),
  );
}

export function registerAllDirectorSubjectRadii(
  state: DirectorCameraState,
  stageIds: readonly string[],
  roots: ReadonlyMap<string, Object3D>,
  frontScene: Scene,
  stageViews?: ReadonlyMap<string, StageView<StageContext>>,
): void {
  for (const id of stageIds) {
    const root = roots.get(id);
    if (!root) continue;
    const view = stageViews?.get(id) ?? viewFor(id);
    registerStageSubjectRadius(state, id, root, frontScene, view);
  }
}