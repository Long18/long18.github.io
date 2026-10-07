import { Vector3, type PerspectiveCamera } from 'three';

import { applyCamera } from '../camera/apply-camera';
import { DEFAULT_CAP_FOV, DEFAULT_DESIGN_FOV } from '../camera/camera-config';
import { sampleCameraPath, type CameraSample } from '../camera/camera-path';
import { fovFor } from '../camera/framing';
import { createRig, type Rig } from '../camera/rig';
import { frozenCameraPath, lerpCameraSample } from './scene-director-camera-blend';
import { SCENE_DIRECTOR_TIMINGS } from './scene-director-config';
import type { SubjectFrameDistance } from '../stages/stage-context';
import {
  publishSubjectFrameDistance,
  resolveStageCamera,
  stageFramesSubject,
  subjectRadiusForStage,
} from './scene-director-frame-subject';
import { tickSubjectFrame } from './scene-director-subject-frame';
import { createSubjectFrameReader, type SubjectFrameReader } from './subject-frame-read';

const aimForDistance = new Vector3();
const RIG_TIME_CONSTANT = 0.12;
const RIG_MAX_OFFSET = 0.18;

export type DirectorCameraState = {
  rig: Rig;
  framingFrom: CameraSample | null;
  framingFromFov: number;
  framingElapsed: number;
  lastStageId: string | null;
  lastLocalProgress: number;
  detachPointer: (() => void) | null;
  subjectFrame: SubjectFrameReader;
  viewportWidth: number;
  viewportHeight: number;
  subjectFrameReady: boolean;
  subjectSlotSync: boolean;
  subjectRadii: Map<string, number>;
  subjectFrameDistanceByStage: Map<string, SubjectFrameDistance>;
};

export function createDirectorCameraState(reducedMotion: boolean): DirectorCameraState {
  return {
    rig: createRig({
      timeConstant: RIG_TIME_CONSTANT,
      maxOffset: RIG_MAX_OFFSET,
      reducedMotion,
    }),
    framingFrom: null,
    framingFromFov: DEFAULT_DESIGN_FOV,
    framingElapsed: Number.POSITIVE_INFINITY,
    lastStageId: null,
    lastLocalProgress: 0,
    detachPointer: null,
    subjectFrame: createSubjectFrameReader(),
    viewportWidth: 1,
    viewportHeight: 1,
    subjectFrameReady: false,
    subjectSlotSync: false,
    subjectRadii: new Map(),
    subjectFrameDistanceByStage: new Map(),
  };
}

export function resizeDirectorCameraViewport(
  state: DirectorCameraState,
  width: number,
  height: number,
): void {
  state.viewportWidth = width > 0 ? width : 1;
  state.viewportHeight = height > 0 ? height : 1;
  state.subjectFrameReady = state.subjectFrame.remeasure(true);
}

export function notifyDirectorStageChanged(state: DirectorCameraState): void {
  state.subjectSlotSync = true;
}

function sampleStage(stageId: string | null, t: number): CameraSample {
  return sampleCameraPath(resolveStageCamera(stageId).path, t);
}

function stageFov(stageId: string | null, aspect: number): number {
  const { designAspect, designFov } = resolveStageCamera(stageId);
  return fovFor({ designAspect, designFov, aspect, capFov: DEFAULT_CAP_FOV });
}

export function tickDirectorCamera(
  camera: PerspectiveCamera,
  state: DirectorCameraState,
  stageId: string | null,
  localProgress: number,
  dt: number,
  reducedMotion: boolean,
  holdZoom = 0,
): void {
  const aspect = camera.aspect > 0 ? camera.aspect : 1;

  if (stageId !== state.lastStageId) {
    if (state.lastStageId) {
      state.framingFrom = sampleStage(state.lastStageId, state.lastLocalProgress);
      state.framingFromFov = stageFov(state.lastStageId, aspect);
      if (reducedMotion) {
        state.framingFrom = null;
        state.framingElapsed = Number.POSITIVE_INFINITY;
      } else {
        state.framingElapsed = 0;
      }
    } else {
      state.framingFrom = null;
      state.framingElapsed = Number.POSITIVE_INFINITY;
    }
    if (state.lastStageId !== null) {
      notifyDirectorStageChanged(state);
    }
    state.lastStageId = stageId;
    state.subjectSlotSync = true;
  }

  if (!state.subjectFrameReady || state.subjectSlotSync) {
    const snap = !state.subjectFrameReady || state.subjectSlotSync;
    const measured = state.subjectFrame.remeasure(snap, stageId);
    if (measured) {
      state.subjectFrameReady = true;
      state.subjectSlotSync = false;
    }
  }

  const targetSample = sampleStage(stageId, localProgress);
  const targetFov = stageFov(stageId, aspect);
  const rigOffset = state.rig.step(dt, localProgress);

  let path = resolveStageCamera(stageId).path;
  let scrubT = localProgress;
  let fov = targetFov;

  const easeSec = SCENE_DIRECTOR_TIMINGS.framingEaseSec;
  if (state.framingFrom && state.framingElapsed < easeSec) {
    state.framingElapsed += dt;
    const blendT =
      reducedMotion || easeSec <= 0 ? 1 : Math.min(1, state.framingElapsed / easeSec);
    const blended = lerpCameraSample(state.framingFrom, targetSample, blendT);
    path = frozenCameraPath(blended);
    scrubT = 0;
    fov = state.framingFromFov + (targetFov - state.framingFromFov) * blendT;
    if (blendT >= 1) state.framingFrom = null;
  }

  applyCamera(camera, {
    path,
    t: scrubT,
    rigOffset,
    influence: 1,
    zoom: holdZoom,
    fov,
  });

  const useSubjectFrame =
    stageFramesSubject(stageId) &&
    state.subjectFrameReady &&
    state.subjectFrame.goal.size > 0;

  const pathTarget = sampleCameraPath(path, scrubT).target;
  aimForDistance.set(...pathTarget);
  let frameDistance = camera.position.distanceTo(aimForDistance);

  if (useSubjectFrame) {
    frameDistance = tickSubjectFrame(camera, state.subjectFrame, {
      viewportWidth: state.viewportWidth,
      viewportHeight: state.viewportHeight,
      dt,
      reducedMotion,
      target: pathTarget,
      subjectRadius: subjectRadiusForStage(state, stageId),
    });
  } else {
    camera.clearViewOffset();
  }

  publishSubjectFrameDistance(
    stageId,
    frameDistance,
    state.subjectFrameDistanceByStage,
  );

  state.lastLocalProgress = localProgress;
}