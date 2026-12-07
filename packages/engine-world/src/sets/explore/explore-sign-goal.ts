import type { CameraShot } from '@long18/engine-world/camera-shot';
import { PLATE_PX_NARROW, PLATE_UP, PLATE_W } from '@long18/engine-world/sets/explore/explore-milestone';
import { explorePinScreenPx } from '@long18/engine-world/sets/explore/explore-pin-project';
import { BOARD_D, SIGN_H, SIGN_Z, boardTargetPx, pinBoardY, pinScaleAt, screenScaleAt } from '@long18/engine-world/sets/explore/explore-pin-scale';
import { declutterSigns } from '@long18/engine-world/sets/explore/explore-sign-lod';

type Foot = { x: number; z: number; y: number };

/** Narrow-screen sign sizes for the current shot: full boards project to rects, year plates are fixed obstacles, `first` (the open card) leads `priority`. */
export function narrowSignGoal(shot: CameraShot, bounds: { w: number; h: number }, buildings: readonly Foot[], plates: readonly Foot[], priority: readonly number[], first: number): number[] {
  const wpx = boardTargetPx(bounds.w);
  const rects = buildings.map((b) => {
    const k = pinScaleAt(shot, bounds, b.x, b.y, b.z);
    const c = explorePinScreenPx(b.x, b.z + SIGN_Z * k, shot, bounds, pinBoardY(b.y, k));
    return { x: c.x, y: c.y, w: wpx, h: (wpx * SIGN_H) / BOARD_D };
  });
  const fixed = plates.map((m) => {
    const k = screenScaleAt(shot, bounds, m.x, m.y, m.z, PLATE_PX_NARROW, PLATE_W, PLATE_UP);
    const c = explorePinScreenPx(m.x, m.z, shot, bounds, m.y + PLATE_UP * k);
    return { x: c.x, y: c.y, w: PLATE_PX_NARROW, h: PLATE_PX_NARROW / 2 };
  });
  return declutterSigns(rects, first < 0 ? priority : [first, ...priority.filter((i) => i !== first)], fixed);
}
