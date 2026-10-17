import { PerspectiveCamera, Vector3 } from 'three';

import type { CameraShot } from '../../camera-shot';

const cam = new PerspectiveCamera();
const point = new Vector3();

/** Maps a pin on the ground to viewport px for the DOM card anchor. */
export function explorePinScreenPx(
  wx: number,
  wz: number,
  shot: CameraShot,
  bounds: { w: number; h: number },
): { x: number; y: number } {
  const w = Math.max(1, bounds.w);
  const h = Math.max(1, bounds.h);
  cam.fov = shot.fov;
  cam.aspect = w / h;
  cam.position.set(shot.position[0], shot.position[1], shot.position[2]);
  cam.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  cam.updateMatrixWorld();
  point.set(wx, 0.45, wz);
  point.project(cam);
  return { x: (point.x * 0.5 + 0.5) * w, y: (-point.y * 0.5 + 0.5) * h };
}