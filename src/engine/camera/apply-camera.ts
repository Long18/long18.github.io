import { PerspectiveCamera, Vector3 } from 'three';

import { sampleCameraPath, type CameraPath } from './camera-path';
import type { RigOffset } from './rig';

export type ApplyCameraInput = {
  path: CameraPath;
  t: number;
  rigOffset: RigOffset;
  influence: number;
  zoom: number;
  fov: number;
};

const eye = new Vector3();
const aim = new Vector3();
const delta = new Vector3();

export function applyCamera(camera: PerspectiveCamera, input: ApplyCameraInput): void {
  const sample = sampleCameraPath(input.path, input.t);

  aim.set(sample.target[0], sample.target[1], sample.target[2]);
  eye.set(sample.position[0], sample.position[1], sample.position[2]);

  const rigScale = input.influence;
  eye.x += input.rigOffset.x * rigScale;
  eye.y += input.rigOffset.y * rigScale;

  if (input.zoom > 0) {
    delta.copy(aim).sub(eye);
    eye.addScaledVector(delta, input.zoom);
  }

  camera.position.copy(eye);
  camera.lookAt(aim);
  camera.fov = input.fov;
  camera.updateProjectionMatrix();
}