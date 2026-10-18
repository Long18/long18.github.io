import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { BASIN } from '../../world/sets/stack/stack-basin-layout';

/*
 * Beat sheet (local t):
 * | t window   | camera                         | subject           | actors              | text (panels)     |
 * | 0          | high 3/4 over basin rim        | basin + rim       | (hidden carriers)   | headline + sub      |
 * | 0–0.6      | slow orbit + rise              | coins arc in      | carriers carry/hide | card + chips beat |
 * | 0.6–0.9    | tighter orbit, lower FOV       | basin fills       | all coins landed    | chips complete    |
 * | 0.9–1      | crane down into basin (hold)   | pile centre       | carriers off        | gate clear        |
 */

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 34 };
const FOCUS: CameraShot['target'] = [0, 0.35, 0];
const PITCH = 0.86;

/** Basin focal bounds for framing tests (world units): the whole bowl plus the pile on top. */
export function stackSubjectBounds() {
  const r = BASIN.radius;
  return { x0: -r, x1: r, y0: 0, y1: BASIN.rim + 0.3, z0: -r, z1: r };
}

/** Orbits the basin centre: yaw swings from a side view to the front while the camera settles in. */
const orbitShot = (t: number): CameraShot => {
  const u = Math.min(1, Math.max(0, t));
  const yaw = 0.62 - u * 0.5;
  const dist = 14.6 - u * 0.7;
  scratch.position[0] = FOCUS[0]! + Math.sin(yaw) * dist * Math.cos(PITCH);
  scratch.position[1] = FOCUS[1]! + Math.sin(PITCH) * dist;
  scratch.position[2] = FOCUS[2]! + Math.cos(yaw) * dist * Math.cos(PITCH);
  scratch.target[0] = FOCUS[0]!;
  scratch.target[1] = FOCUS[1]!;
  scratch.target[2] = FOCUS[2]!;
  scratch.fov = 34;
  return scratch;
};

const KEYS: readonly CameraKey[] = Array.from({ length: 11 }, (_, i) => {
  const s = orbitShot(i / 10);
  return {
    t: i / 10,
    shot: {
      position: [s.position[0], s.position[1], s.position[2]],
      target: [s.target[0], s.target[1], s.target[2]],
      fov: s.fov,
    },
  };
});

/** Orbits the basin and settles on the pile for the hold. */
export function stackCameraPath(t: number): CameraShot {
  return cameraAt(KEYS, t, scratch);
}