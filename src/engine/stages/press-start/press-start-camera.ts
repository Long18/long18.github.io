import type { CameraShot } from '../../world/camera-shot';
import { pressStartLiveShot } from '../../world/sets/press-start/press-start-film';

const out: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 38 };

/*
 * Beat sheet (the gate holds t = 0, so the camera is a looping film on clock time, see press-start-film.ts):
 * | time (s)  | camera                       | subject          | actors                 | props               |
 * | 0–7.4     | wide, push in on pair A      | pair A + trio    | pairs talk in turns    | bubbles, coin kick  |
 * | 7.4–12    | slow orbit round the pedestal| whole set        | reactions, jumps, dust | coin fountain       |
 * | 12–18     | push in on pair B, back wide | pair B + trio    | pairs talk in turns    | sparkles            |
 * | hold 0..1 | eases to the square-on shot  | trio + crowd     | turn to camera, cheer  | "!" bubbles, confetti|
 */

/** The gate film's current shot (written by the world set each frame; the wide shot until the set exists). */
export function pressStartCameraPath(): CameraShot {
  const live = pressStartLiveShot();
  for (let i = 0; i < 3; i += 1) {
    out.position[i] = live.position[i];
    out.target[i] = live.target[i];
  }
  out.fov = live.fov;
  return out;
}
