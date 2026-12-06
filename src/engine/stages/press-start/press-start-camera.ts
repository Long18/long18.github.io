import type { CameraShot } from '@long18/engine-world/camera-shot';

const shot: CameraShot = { position: [0, 1.6, 6.5], target: [0, 1.5, 0], fov: 38 };

/** A fixed shot square-on to the hand under the ice. */
export function pressStartCameraPath(): CameraShot {
  return shot;
}
