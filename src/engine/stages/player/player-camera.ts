import { cameraAt } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { PLAYER_BOARD, PLAYER_PODIUM } from '../../world/sets/player/player-layout';

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 36, fitAspect: 1.0 };
const focusX = (PLAYER_PODIUM.x + PLAYER_BOARD.x) * 0.5;
const focusZ = (PLAYER_PODIUM.z + PLAYER_BOARD.z) * 0.5;

/*
 * Beat sheet (segment 1 local t):
 * | t window | camera                 | subject           | actors                    | props              | text (panels)     |
 * | 0–1      | wide → medium crane in | hero + YRS board  | hero walks 0–0.6, idles   | bar fills 0.5–1    | headline (t=0)    |
 * | 0–0.6    | push on scroll         | podium focal      | mates trail, walk           | coins pop with bar | subtitle 0–0.85   |
 * | 0.8–1    | hold medium            | board readable    | mates cheer                 | coins visible      | card 0.3–1        |
 */
const LOOK_Y = 0.95;
const PITCH = 0.72;

/** Camera on a ring around the group: `dist` from the look point, pitched `PITCH` rad above the ground plane. */
const key = (t: number, dist: number, yaw: number, fov: number) => ({
  t,
  shot: {
    position: [
      focusX - 0.4 + Math.sin(yaw) * dist * Math.cos(PITCH),
      LOOK_Y + dist * Math.sin(PITCH),
      focusZ + Math.cos(yaw) * dist * Math.cos(PITCH),
    ] as [number, number, number],
    target: [focusX - 0.4, LOOK_Y, focusZ] as [number, number, number],
    fov,
    fitAspect: 1.0,
  },
});
const KEYS = [key(0, 9.6, 0.34, 38), key(0.55, 9.2, 0.18, 38), key(1, 8.8, 0.06, 38)];

/** Dollies and cranes from wide to medium over the hero and YRS board. */
export function playerCameraPath(t: number): CameraShot {
  return cameraAt(KEYS, t, scratch);
}