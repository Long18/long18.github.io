import { PerspectiveCamera, Vector3 } from 'three';

import { effectiveFov, type CameraShot } from '@long18/engine-world/camera-shot';

const cam = new PerspectiveCamera();
const point = new Vector3();

/** Maps a world point (a pin's foot by default; pass `wy` for its board) to viewport px for the DOM card anchor. */
export function explorePinScreenPx(
  wx: number,
  wz: number,
  shot: CameraShot,
  bounds: { w: number; h: number },
  wy = 0.45,
): { x: number; y: number } {
  const w = Math.max(1, bounds.w);
  const h = Math.max(1, bounds.h);
  cam.aspect = w / h;
  cam.fov = effectiveFov(shot, cam.aspect);
  cam.updateProjectionMatrix();
  cam.position.set(shot.position[0], shot.position[1], shot.position[2]);
  cam.lookAt(shot.target[0], shot.target[1], shot.target[2]);
  cam.updateMatrixWorld();
  point.set(wx, wy, wz);
  point.project(cam);
  return { x: (point.x * 0.5 + 0.5) * w, y: (-point.y * 0.5 + 0.5) * h };
}