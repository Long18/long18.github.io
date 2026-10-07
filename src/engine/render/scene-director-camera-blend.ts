import type { CameraPath, CameraSample } from '../camera/camera-path';

export function lerpCameraSample(a: CameraSample, b: CameraSample, t: number): CameraSample {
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

export function frozenCameraPath(sample: CameraSample): CameraPath {
  return [{ t: 0, position: [...sample.position], target: [...sample.target] }];
}