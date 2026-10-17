import { describe, expect, it } from 'vitest';

import { exploreHandoffShot } from '../../../src/engine/stages/explore/explore-handoff-shot';
import { exploreFreeArea, exploreSubjectBox } from '../../../src/engine/stages/explore/explore-framing';

const focalInside = (box: { left: number; top: number; right: number; bottom: number }, zone: typeof box) => {
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  return cx >= zone.left && cx <= zone.right && cy >= zone.top && cy <= zone.bottom;
};

const tallEnough = (box: { top: number; bottom: number }, zone: { top: number; bottom: number }) =>
  box.bottom - box.top >= (zone.bottom - zone.top) / 4;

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
    });
  }
});