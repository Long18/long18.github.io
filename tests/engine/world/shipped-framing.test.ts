import { describe, expect, it } from 'vitest';

import { createShippedCameraPath, shippedSubjectBounds } from '../../../src/engine/stages/shipped/shipped-camera';
import { projectFocal, viewportFreeArea, type Viewport } from './subject-framing';

const VIEWPORTS: Viewport[] = [
  { w: 1440, h: 900, wide: true },
  { w: 500, h: 900, wide: false },
];

describe('shipped framing', () => {
  const path = createShippedCameraPath(3);
  const bounds = shippedSubjectBounds(3);
  const center = {
    x: (bounds.x0 + bounds.x1) / 2,
    y: (bounds.y0 + bounds.y1) / 2,
    z: (bounds.z0 + bounds.z1) / 2,
  };

  it.each(VIEWPORTS)('centres the shelf focal inside the free area at $w×$h', (vp) => {
    const free = viewportFreeArea(vp);
    const minH = (free.bottom - free.top) / 3;
    for (let k = 0; k <= 10; k += 1) {
      const shot = path(k / 10);
      const focal = projectFocal(shot, vp, center, 0.52);
      expect(focal.cx).toBeGreaterThanOrEqual(free.left);
      expect(focal.cx).toBeLessThanOrEqual(free.right);
      expect(focal.cy).toBeGreaterThanOrEqual(free.top);
      expect(focal.cy).toBeLessThanOrEqual(free.bottom);
      expect(Math.abs(focal.bottom - focal.top)).toBeGreaterThan(minH * 0.65);
    }
  });
});