import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../../../src/content/snapshot/load-snapshot';
import { exploreHandoffShot } from '../../../../src/engine/stages/explore/explore-handoff-shot';
import { exploreCameraShot } from '../../../../src/engine/stages/explore/explore-camera';
import { START_ZOOM } from '../../../../src/engine/stages/explore/explore-marker-spot';
import { exploreTown } from '../../../../src/engine/world/sets/explore/explore-town';
import { uvToWorld } from '../../../../src/engine/world/sets/explore/explore-map-uv';
import { explorePinScreenPx } from '../../../../src/engine/world/sets/explore/explore-pin-project';
import { declutterSigns, overlapShare } from '../../../../src/engine/world/sets/explore/explore-sign-lod';
import { BOARD_D, SIGN_H, SIGN_Z, boardTargetPx, pinBoardY, pinScaleAt } from '../../../../src/engine/world/sets/explore/explore-pin-scale';
import { islandOutline } from '../../../../src/engine/world/sets/explore/explore-terrain';
import { defaultExploreMapRow } from '../../../../src/content/explore-map-defaults';
import { offsetPolygon, type Pt } from '../../../../src/engine/world/sets/explore/explore-geometry';

const blank = () => ({ position: [0, 0, 0] as [number, number, number], target: [0, 0, 0] as [number, number, number], fov: 0 });
const FOOT = 0.55;
const spots = exploreTown(loadSnapshot('en')).spots;

/** On-screen width of the shop sign of the building at index i along the road, projected through the real camera. */
function boardPx(view: { w: number; h: number }, i: number, zoom = START_ZOOM) {
  const shot = exploreCameraShot({ x: 0, y: 0, zoom, vx: 0, vy: 0 }, view, blank());
  const { x, z } = spots[i]!;
  const k = pinScaleAt(shot, view, x, FOOT, z);
  const y = pinBoardY(FOOT, k);
  const a = explorePinScreenPx(x - (k * BOARD_D) / 2, z + SIGN_Z * k, shot, view, y);
  const b = explorePinScreenPx(x + (k * BOARD_D) / 2, z + SIGN_Z * k, shot, view, y);
  return Math.hypot(b.x - a.x, b.y - a.y);
}

describe('shop sign size at the opening shot', () => {
  it('is at least 56 px at 1440 for every building', () => {
    for (let i = 0; i < spots.length; i += 1) expect(boardPx({ w: 1440, h: 900 }, i)).toBeGreaterThanOrEqual(56);
  });
  it('is at least 44 px at 500 for every building', () => {
    for (let i = 0; i < spots.length; i += 1) expect(boardPx({ w: 500, h: 900 }, i)).toBeGreaterThanOrEqual(44);
  });
  it('stays the same size when zoomed in, so a district keeps readable signs', () => {
    const a = boardPx({ w: 1440, h: 900 }, 3, START_ZOOM);
    expect(boardPx({ w: 1440, h: 900 }, 3, 2.2)).toBeCloseTo(a, 0);
  });
});

describe('island framing at the opening shot (Q10, Q12)', () => {
  const zones = defaultExploreMapRow.zones.map((z) => ({
    poly: z.polygon.map((p) => {
      const w = uvToWorld(p[0], p[1]);
      return [w.x, w.z] as Pt;
    }),
  }));
  const shore = offsetPolygon(islandOutline(zones), 1.1);
  for (const view of [{ w: 1440, h: 900 }, { w: 500, h: 900 }]) {
    it(`fits the shoreline inside the 10 px frame at ${view.w}`, () => {
      const shot = exploreHandoffShot(view, blank());
      for (const [x, z] of shore) {
        const p = explorePinScreenPx(x, z, shot, view, 0);
        expect(p.x).toBeGreaterThanOrEqual(10);
        expect(p.x).toBeLessThanOrEqual(view.w - 10);
        expect(p.y).toBeGreaterThanOrEqual(10);
        expect(p.y).toBeLessThanOrEqual(view.h - 10);
      }
    });
    it(`keeps the title corner clear at ${view.w}`, () => {
      const shot = exploreHandoffShot(view, blank());
      for (const [x, z] of shore) {
        const p = explorePinScreenPx(x, z, shot, view, 0);
        expect(p.x < view.w * 0.24 && p.y < view.h * 0.12).toBe(false);
      }
    });
  }
});

describe('narrow declutter at the 500×900 opening shot', () => {
  it('leaves no two visible sign rects overlapping more than 10 % of the smaller', () => {
    const view = { w: 500, h: 900 };
    const shot = exploreHandoffShot(view, blank());
    const wpx = boardTargetPx(view.w);
    const rects = spots.map((s) => {
      const k = pinScaleAt(shot, view, s.x, FOOT, s.z);
      const c = explorePinScreenPx(s.x, s.z + SIGN_Z * k, shot, view, pinBoardY(FOOT, k));
      return { x: c.x, y: c.y, w: wpx, h: (wpx * SIGN_H) / BOARD_D };
    });
    const f = declutterSigns(rects, rects.map((_, i) => rects.length - 1 - i));
    const shown = rects.map((r, i) => ({ ...r, w: r.w * f[i]!, h: r.h * f[i]! })).filter((r) => r.w > 0);
    expect(shown.length).toBeGreaterThan(spots.length / 2);
    for (let a = 0; a < shown.length; a += 1) for (let b = a + 1; b < shown.length; b += 1) expect(overlapShare(shown[a]!, shown[b]!)).toBeLessThanOrEqual(0.1);
  });
  it('keeps the first-priority sign a full board and hides the one it covers', () => {
    expect(declutterSigns([{ x: 0, y: 0, w: 45, h: 28 }, { x: 5, y: 0, w: 45, h: 28 }], [1, 0])).toEqual([0, 1]);
  });
});
