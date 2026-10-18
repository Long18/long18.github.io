import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { SHELF, shelfBoardX, shelfWidth, shippedCrowdX } from '../../world/sets/shipped/shipped-shelf-layout';
import { shippedMark } from './shipped-vars';

/*
 * Beat sheet (local t, overlapping windows):
 * | t window   | camera                         | subject              | actors                         | text (panels)        |

 * | 0–0.25     | dolly toward board 0           | board 0 appears      | carrier 0 walk/carry/drop      | card 1 fields        |
 * | 0.25–0.5   | track board 1                  | board 1 lands        | carrier 1 sequence             | card 2 fields        |
 * | 0.5–0.75   | track board 2                  | board 2 lands        | carrier 2 sequence             | card 3 fields        |
 * | 0.75–0.92  | ease along full shelf          | all boards lit       | carriers join crowd row        | last card holds      |
 * | 0.92–1     | push-in toward shelf centre    | shelf fills frame    | crowd lean (hold gate)         | card + gate          |
 */

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 22, fitAspect: 0.9 };
const PITCH = 0.62;
const LOOK_Y = 1.3;
const LOOK_Z = 1.45;
const DIST = 20.4;

/** Shelf, boards and the crew in front of it (world units), for framing tests. */
export function shippedSubjectBounds(count: number) {
  const n = Math.max(1, count);
  const half = Math.max(shelfWidth(n) / 2, Math.abs(shippedCrowdX(0, n)) + 0.4);
  return { x0: -half, x1: half, y0: 0, y1: SHELF.y + SHELF.boardH + 0.2, z0: SHELF.z - 0.6, z1: SHELF.crowdZ + 0.35 + 0.4 };
}

/** Camera on a ring around the shelf centre: `dist` from the look point, pitched `PITCH` above the ground. */
const key = (t: number, dist: number, yaw: number, lookX: number): CameraKey => ({
  t,
  shot: {
    position: [
      lookX + Math.sin(yaw) * dist * Math.cos(PITCH),
      LOOK_Y + Math.sin(PITCH) * dist,
      LOOK_Z + Math.cos(yaw) * dist * Math.cos(PITCH),
    ],
    target: [lookX, LOOK_Y, LOOK_Z],
    fov: 22,
    fitAspect: 0.9,
  },
});

/**
 * The shelf and the crew stay centred; the camera drifts from a side view to the front, nudging toward each
 * board as it lands, and settles close for the hold.
 */
export function createShippedCameraPath(count: number): (t: number) => CameraShot {
  const n = Math.max(1, count);
  const keys: CameraKey[] = [key(0, DIST + 0.4, 0.02, 0)];
  for (let i = 0; i < n; i += 1) {
    const mark = shippedMark(i, n);
    const yaw = 0.02 - 0.04 * mark;
    keys.push(key(Math.min(0.9, mark), DIST + 0.3 - 0.5 * mark, yaw, shelfBoardX(i, n) * 0.02));
  }
  keys.push(key(1, DIST - 0.3, -0.01, 0));
  return (t: number) => cameraAt(keys, t, scratch);
}
