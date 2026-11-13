import { cameraAt } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { PLAYER_PODIUM } from '../../world/sets/player/player-layout';

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 36, fitAspect: 1.0 };
const focusX = PLAYER_PODIUM.x - 0.5; // aims left of the hand, so the hand reaches in from the right
const focusZ = PLAYER_PODIUM.z;

/*
 * Beat sheet (segment 1 local t):
 * | t window | camera                 | subject                | actors                         | props                         | text (panels)       |
 * | 0-0.3    | wide, crane in         | hero walks to podium   | hero walks 0-0.6, then turns   | board paints name/class/base  | beat-1 (tl)         |
 * | 0.3-0.55 | medium                 | hero + coin ring       | mates trail, walk              | ring of skill coins opens     | beat-2 (br)         |
 * | 0.5-1    | hold medium            | board stats readable   | mates cheer from 0.8 (level up) | XP bar fills 0.5-1            | beat-3 (tl), beat-4 (br) |
 */
const LOOK_Y = 1.7;
const PITCH = 0.25;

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
const KEYS = [key(0, 4.6, 0.2, 38), key(0.55, 4.6, 0.1, 38), key(1, 4.6, 0, 38)];

/** Dollies and cranes from wide to medium over the hero and YRS board. */
export function playerCameraPath(t: number): CameraShot {
  return cameraAt(KEYS, t, scratch);
}