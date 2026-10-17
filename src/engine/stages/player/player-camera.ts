import { cameraAt } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { PLAYER_BOARD, PLAYER_PODIUM } from '../../world/sets/player/player-layout';

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 36 };
const focusX = (PLAYER_PODIUM.x + PLAYER_BOARD.x) * 0.5;
const focusZ = (PLAYER_PODIUM.z + PLAYER_BOARD.z) * 0.5;

/*
 * Beat sheet (segment 1 local t):
 * | t window | camera                 | subject           | actors                    | props              | text (panels)     |
 * | 0–1      | wide → medium crane in | hero + YRS board  | hero walks 0–0.6, idles   | bar fills 0.5–1    | headline (t=0)    |
 * | 0–0.6    | push on scroll         | podium focal      | mates trail, walk           | coins pop with bar | subtitle 0–0.85   |
 * | 0.8–1    | hold medium            | board readable    | mates cheer                 | coins visible      | card 0.3–1        |
 */
const KEYS = [
  { t: 0, shot: { position: [focusX + 0.6, 7.2, 15.5] as [number, number, number], target: [focusX, 1.15, focusZ] as [number, number, number], fov: 40 } },
  { t: 0.55, shot: { position: [focusX + 0.35, 6.2, 11.5] as [number, number, number], target: [focusX, 1.08, focusZ] as [number, number, number], fov: 37 } },
  { t: 1, shot: { position: [focusX + 0.25, 5.5, 9.2] as [number, number, number], target: [focusX, 1.02, focusZ] as [number, number, number], fov: 34 } },
];

/** Dollies and cranes from wide to medium over the hero and YRS board. */
export function playerCameraPath(t: number): CameraShot {
  return cameraAt(KEYS, t, scratch);
}