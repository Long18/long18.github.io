import { describe, expect, it } from 'vitest';

import { explorePinUvFromIndex } from '../../../src/content/explore-map-pin-layout';
import { exploreHandoffShot } from '../../../src/engine/stages/explore/explore-handoff-shot';
import { exploreFreeArea, exploreSubjectBox } from '../../../src/engine/stages/explore/explore-framing';
import { explorePinScreenPx } from '../../../src/engine/world/sets/explore/explore-pin-project';
import { uvToWorld } from '../../../src/engine/world/sets/explore/explore-map-uv';

const focalInside = (box: { left: number; top: number; right: number; bottom: number }, zone: typeof box) => {
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  return cx >= zone.left && cx <= zone.right && cy >= zone.top && cy <= zone.bottom;
};

const tallEnough = (box: { top: number; bottom: number }, zone: { top: number; bottom: number }) =>
  box.bottom - box.top >= (zone.bottom - zone.top) / 4;

const HEAD_R = 0.52;
const THUMB_R = HEAD_R * 1.7;

const pinDiscPx = (
  shot: ReturnType<typeof exploreHandoffShot>,
  viewport: { w: number; h: number },
  wx: number,
  wz: number,
) => {
  const c = explorePinScreenPx(wx, wz, shot, viewport);
  const e = explorePinScreenPx(wx + THUMB_R, wz, shot, viewport);
  return Math.hypot(e.x - c.x, e.y - c.y) * 2;
};

describe('explore framing (Q10, Q11)', () => {
  for (const viewport of [{ w: 1440, h: 900 }, { w: 500, h: 900 }] as const) {
    it(`frames the map in the free area at ${viewport.w}×${viewport.h}`, () => {
      const shot = exploreHandoffShot(viewport, {
        position: [0, 0, 0],
        target: [0, 0, 0],
        fov: 35,
      });
      const zone = exploreFreeArea(viewport);
      const subject = exploreSubjectBox(shot, viewport);
      expect(focalInside(subject, zone)).toBe(true);
      expect(tallEnough(subject, zone)).toBe(true);
      const pin = uvToWorld(explorePinUvFromIndex(0).u, explorePinUvFromIndex(0).v);
      if (viewport.w >= 900) {
        expect(pinDiscPx(shot, viewport, pin.x, pin.z)).toBeGreaterThanOrEqual(48);
        const guide = { x: pin.x - 2.8, z: pin.z - 2.4 };
        const gp = explorePinScreenPx(guide.x, guide.z, shot, viewport);
        expect(gp.x).toBeGreaterThanOrEqual(zone.left);
        expect(gp.x).toBeLessThanOrEqual(zone.right);
        expect(gp.y).toBeGreaterThanOrEqual(zone.top);
        expect(gp.y).toBeLessThanOrEqual(zone.bottom);
      }
    });
  }
});