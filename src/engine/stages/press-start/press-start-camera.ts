import { cameraAt } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { pressStartOrbitYaw } from '../../world/sets/press-start/press-start-orbit';

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 38 };

/*
 * Beat sheet (local t, gate segment — camera may drift on time via pressStartOrbitYaw):
 * | t window | camera              | subject        | actors              | props           | text              |
 * | 0–1      | high 3/4 dolly in   | pedestal trio  | trio idle; red point| coin fountain   | name+role (t=0)   |
 * | 0–1      | slow yaw on time    | centred focal  | crowd wave cycles   | coins rise/spin | hold pill (HUD)   |
 */
const KEYS = [
  { t: 0, shot: { position: [-1.4, 7.8, 11.5] as [number, number, number], target: [0.55, 0.85, 0] as [number, number, number], fov: 38 } },
  { t: 1, shot: { position: [-0.9, 7.2, 10.5] as [number, number, number], target: [0.55, 0.85, 0] as [number, number, number], fov: 36 } },
];

/** High three-quarter view; subject sits slightly right of frame for the name on the left. */
export function pressStartCameraPath(t: number): CameraShot {
  const shot = cameraAt(KEYS, t, scratch);
  const yaw = pressStartOrbitYaw();
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  const [px, , pz] = shot.position;
  shot.position[0] = px * cos - pz * sin;
  shot.position[2] = px * sin + pz * cos;
  const [tx, ty, tz] = shot.target;
  shot.target[0] = tx * cos - tz * sin;
  shot.target[2] = tx * sin + tz * cos;
  shot.target[1] = ty;
  return shot;
}