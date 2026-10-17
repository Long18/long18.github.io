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
const FOCUS: CameraShot['target'] = [1.05, 0.44, 0];

/** Basin focal bounds for framing tests (world units). */
export function stackSubjectBounds() {
  const r = BASIN.radius * 0.62;
  return { x0: -r, x1: r, y0: BASIN.y, y1: BASIN.y + 0.95, z0: -r, z1: r };
}

const orbitShot = (t: number): CameraShot => {
  const u = Math.min(1, Math.max(0, t));
  const yaw = 1.02 + u * 0.55;
  const rad = 8.6 - u * 1.6;
  const push = u > 0.9 ? (u - 0.9) / 0.1 : 0;
  const height = 5.4 + u * 1.1 - push * 0.35;
  scratch.position[0] = Math.sin(yaw) * rad + FOCUS[0]! + 0.35;
  scratch.position[1] = height;
  scratch.position[2] = Math.cos(yaw) * rad + 0.9;
  scratch.target[0] = FOCUS[0]!;
  scratch.target[1] = FOCUS[1]! + u * 0.08;
  scratch.target[2] = FOCUS[2]!;
  scratch.fov = 34 - u * 1.5;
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

/** Orbits the basin while rising; the last tenth cranes into the pile for the hold. */
export function stackCameraPath(t: number): CameraShot {
  return cameraAt(KEYS, t, scratch);
}