import type { PerspectiveCamera } from 'three';

import { applyCamera } from '../camera/apply-camera';
import {
  DEFAULT_CAP_FOV,
  DEFAULT_DESIGN_ASPECT,
  DEFAULT_DESIGN_FOV,
} from '../camera/camera-config';
import { sampleCameraPath, type CameraPath, type CameraSample } from '../camera/camera-path';
import { fovFor } from '../camera/framing';
import { createRig, type Rig } from '../camera/rig';
import { viewFor } from '../stages/stage-registry';
import type { StageCamera } from '../stages/stage-view';
import { SCENE_DIRECTOR_TIMINGS } from './scene-director-config';

const RIG_TIME_CONSTANT = 0.12;
const RIG_MAX_OFFSET = 0.18;

const DEFAULT_FRAMED_CAMERA: StageCamera = {
  path: [
    { t: 0, position: [0, 0, 5], target: [0, 0, 0] },
    { t: 1, position: [0, 0, 4.4], target: [0, 0, 0] },
  ],
  designAspect: DEFAULT_DESIGN_ASPECT,
  designFov: DEFAULT_DESIGN_FOV,
};

export type DirectorCameraState = {
  rig: Rig;
  framingFrom: CameraSample | null;
  framingFromFov: number;
  framingElapsed: number;
  lastStageId: string | null;
  lastLocalProgress: number;
  detachPointer: (() => void) | null;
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
  };
}

function stageCamera(stageId: string | null): StageCamera {
  if (!stageId) return DEFAULT_FRAMED_CAMERA;
  const view = viewFor(stageId);
  return view?.camera ?? DEFAULT_FRAMED_CAMERA;
}

function sampleStage(stageId: string | null, t: number): CameraSample {
  return sampleCameraPath(stageCamera(stageId).path, t);
}

function stageFov(stageId: string | null, aspect: number): number {
  const { designAspect, designFov } = stageCamera(stageId);
  return fovFor({
    designAspect,
    designFov,
    aspect,
    capFov: DEFAULT_CAP_FOV,
  });
}

function lerpSample(a: CameraSample, b: CameraSample, t: number): CameraSample {
  const u = t < 0 ? 0 : t > 1 ? 1 : t;
  return {
    position: [
      a.position[0] + (b.position[0] - a.position[0]) * u,
      a.position[1] + (b.position[1] - a.position[1]) * u,
      a.position[2] + (b.position[2] - a.position[2]) * u,
    ],
    target: [
      a.target[0] + (b.target[0] - a.target[0]) * u,
      a.target[1] + (b.target[1] - a.target[1]) * u,
      a.target[2] + (b.target[2] - a.target[2]) * u,
    ],
  };
}

function frozenPath(sample: CameraSample): CameraPath {
  return [{ t: 0, position: [...sample.position], target: [...sample.target] }];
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
    state.lastStageId = stageId;
  }

  const targetSample = sampleStage(stageId, localProgress);
  const targetFov = stageFov(stageId, aspect);
  const rigOffset = state.rig.step(dt, localProgress);

  let path = stageCamera(stageId).path;
  let scrubT = localProgress;
  let fov = targetFov;

  const easeSec = SCENE_DIRECTOR_TIMINGS.framingEaseSec;
  if (state.framingFrom && state.framingElapsed < easeSec) {
    state.framingElapsed += dt;
    const blendT =
      reducedMotion || easeSec <= 0 ? 1 : Math.min(1, state.framingElapsed / easeSec);
    const blended = lerpSample(state.framingFrom, targetSample, blendT);
    path = frozenPath(blended);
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

  state.lastLocalProgress = localProgress;
}