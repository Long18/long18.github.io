import { describe, expect, it } from 'vitest';

import { timelineCameraPath } from '../../../src/engine/stages/timeline/timeline-camera';
import { timelineFreeArea, timelineSubjectBox } from '../../../src/engine/stages/timeline/timeline-framing';

const focalInside = (box: { left: number; top: number; right: number; bottom: number }, zone: typeof box) => {
  const cx = (box.left + box.right) / 2;
  const cy = (box.top + box.bottom) / 2;
  return cx >= zone.left && cx <= zone.right && cy >= zone.top && cy <= zone.bottom;
};

const tallEnough = (box: { top: number; bottom: number }, zone: { top: number; bottom: number }) =>
  box.bottom - box.top >= (zone.bottom - zone.top) / 4;

describe('timeline framing (Q10, Q11)', () => {
  for (const viewport of [{ w: 1440, h: 900 }, { w: 500, h: 900 }] as const) {
    it(`keeps the runner in the free area at ${viewport.w}×${viewport.h}`, () => {
      const zone = timelineFreeArea(viewport);
      for (const t of [0, 0.35, 0.7, 0.75]) {
        const shot = timelineCameraPath(t);
        const subject = timelineSubjectBox(shot, t, viewport);
        expect(focalInside(subject, zone)).toBe(true);
        expect(tallEnough(subject, zone)).toBe(true);
      }
    });
  }
});