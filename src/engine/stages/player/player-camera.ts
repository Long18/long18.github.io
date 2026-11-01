import { cameraAt } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { PLAYER_BOARD, PLAYER_PODIUM } from '../../world/sets/player/player-layout';

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 36, fitAspect: 1.0 };
const focusX = (PLAYER_PODIUM.x + PLAYER_BOARD.x) * 0.5;
const focusZ = (PLAYER_PODIUM.z + PLAYER_BOARD.z) * 0.5;

/*
 * Beat sheet (segment 1 local t):
 * | t window | camera                 | subject                | actors                         | props                         | text (panels)       |
 * | 0-0.3    | wide, crane in         | hero walks to podium   | hero walks 0-0.6, then turns   | board paints name/class/base  | beat-1 (tl)         |
 * | 0.3-0.55 | medium                 | hero + coin ring       | mates trail, walk              | ring of skill coins opens     | beat-2 (br)         |
 * | 0.5-1    | hold medium            | board stats readable   | mates cheer from 0.8 (level up) | XP bar fills 0.5-1            | beat-3 (tl), beat-4 (br) |
 */
const LOOK_Y = 0.95;
const PITCH = 0.72;

/** Camera on a ring around the group: `dist` from the look point, pitched `PITCH` rad above the ground plane. */
const key = (t: number, dist: number, yaw: number, fov: number) => ({
  t,
  shot: {
    position: [
      focusX - 0.5 + Math.sin(yaw) * dist * Math.cos(PITCH),
      LOOK_Y + dist * Math.sin(PITCH),
      focusZ + Math.cos(yaw) * dist * Math.cos(PITCH),
    ] as [number, number, number],
    target: [focusX - 0.5, LOOK_Y, focusZ] as [number, number, number],
    fov,
    fitAspect: 1.0,
  },
});
const KEYS = [key(0, 9.60, 0.34, 38), key(0.55, 9.20, 0.18, 38), key(1, 8.80, 0.06, 38)];

/** Dollies and cranes from wide to medium over the hero and YRS board. */
export function playerCameraPath(t: number): CameraShot {
  return cameraAt(KEYS, t, scratch);
}