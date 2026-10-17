import { cameraAt, type CameraKey } from '../../world/camera-path';
import type { CameraShot } from '../../world/camera-shot';
import { SHELF, shelfBoardX } from '../../world/sets/shipped/shipped-shelf-layout';
import { shippedMark } from './shipped-vars';

/*
 * Beat sheet (local t, overlapping windows):
 * | t window   | camera                         | subject              | actors                         | text (panels)        |
 * | 0          | wide 3/4 left of shelf       | shelf + plank visible| crowd idle at entry            | headline + subtitle  |
 * | 0–0.25     | dolly toward board 0           | board 0 appears      | carrier 0 walk/carry/drop      | card 1 fields        |
 * | 0.25–0.5   | track board 1                  | board 1 lands        | carrier 1 sequence             | card 2 fields        |
 * | 0.5–0.75   | track board 2                  | board 2 lands        | carrier 2 sequence             | card 3 fields        |
 * | 0.75–0.92  | ease along full shelf          | all boards lit       | carriers join crowd row        | last card holds      |
 * | 0.92–1     | push-in toward shelf centre    | shelf fills frame    | crowd lean (hold gate)         | card + gate          |
 */

const scratch: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 35 };
const PANEL_BIAS_X = 0.55;

/** Focal board cluster for framing tests (world units). */
export function shippedSubjectBounds(count: number) {
  const n = Math.max(1, count);
  const mid = Math.floor((n - 1) / 2);
  const cx = shelfBoardX(mid, n);
  const w = SHELF.boardW * 1.05;
  return {
    x0: cx - w / 2,
    x1: cx + w / 2,
    y0: SHELF.y,
    y1: SHELF.y + SHELF.boardH + 0.12,
    z0: SHELF.z - 0.15,
    z1: SHELF.z + 0.22,
  };
}

const look = (px: number, py: number, pz: number, tx: number, ty: number, fov: number): CameraKey['shot'] => ({
  position: [px, py, pz],
  target: [tx - PANEL_BIAS_X, ty, SHELF.z],
  fov,
});

function cameraKeys(count: number): CameraKey[] {
  const n = Math.max(1, count);
  const midX = (shelfBoardX(0, n) + shelfBoardX(n - 1, n)) / 2;
  const keys: CameraKey[] = [{ t: 0, shot: look(midX - 2.2, 4.9, 9.8, midX, SHELF.y + 0.55, 32) }];
  for (let i = 0; i < n; i += 1) {
    const mark = shippedMark(i, n);
    const bx = shelfBoardX(i, n);
    const blend = (bx - midX) * 0.35;
    keys.push({
      t: Math.max(0.06, mark - 0.1),
      shot: look(midX + blend - 1.8, 4.5, 8.6, midX + blend, SHELF.y + 0.52, 31),
    });
    keys.push({
      t: Math.min(0.94, mark + 0.04),
      shot: look(midX + blend - 1, 4.3, 8, midX + blend, SHELF.y + 0.5, 30),
    });
  }
  keys.push({ t: 0.92, shot: look(midX - 1.2, 3.9, 7.4, midX, SHELF.y + 0.48, 29) });
  keys.push({ t: 1, shot: look(midX - 0.7, 3.5, 6.8, midX, SHELF.y + 0.46, 28) });
  return keys;
}

/** Dollies along the shelf so each landing board is centred when it lands; push-in at the hold. */
export function createShippedCameraPath(count: number): (t: number) => CameraShot {
  const keys = cameraKeys(count);
  return (t: number) => cameraAt(keys, t, scratch);
}