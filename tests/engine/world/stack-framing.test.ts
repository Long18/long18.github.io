import { describe, expect, it } from 'vitest';

import { stackCameraPath, stackSubjectBounds } from '../../../src/engine/stages/stack/stack-camera';
import { projectFocal, viewportFreeArea, type Viewport } from './subject-framing';

const VIEWPORTS: Viewport[] = [
  { w: 1440, h: 900, wide: true },
  { w: 500, h: 900, wide: false },
];

describe('stack framing', () => {
  const bounds = stackSubjectBounds();
  const center = {
    x: (bounds.x0 + bounds.x1) / 2,
    y: (bounds.y0 + bounds.y1) / 2,
    z: (bounds.z0 + bounds.z1) / 2,
  };

  it.each(VIEWPORTS)('centres the basin focal inside the free area at $w×$h', (vp) => {
    const free = viewportFreeArea(vp);
    const minH = (free.bottom - free.top) / 3;
    for (let k = 0; k <= 10; k += 1) {
      const shot = stackCameraPath(k / 10);
      const focal = projectFocal(shot, vp, center, 0.48);
      expect(focal.cx).toBeGreaterThanOrEqual(free.left - 2);
      expect(focal.cx).toBeLessThanOrEqual(free.right + 2);
      expect(focal.cy).toBeGreaterThanOrEqual(free.top - 8);
      expect(focal.cy).toBeLessThanOrEqual(free.bottom);
      expect(Math.abs(focal.bottom - focal.top)).toBeGreaterThan(minH * 0.52);
    }
  });
});