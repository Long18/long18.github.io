import { describe, it } from 'vitest';

import { createShippedCameraPath, shippedSubjectBounds } from '../../../src/engine/stages/shipped/shipped-camera';
import { assertFramed, PROGRESS, projectSubjectBox, VIEWPORTS, worldBox } from './framing-helpers';

describe('shipped framing (Q10, Q11, design 16)', () => {
  const path = createShippedCameraPath(3);
  const b = shippedSubjectBounds(3);
  const { centre, half } = worldBox([b.x0, b.y0, b.z0], [b.x1, b.y1, b.z1]);

  for (const { w, h } of VIEWPORTS) {
    it(`fits shelf, boards and crew in the free area at ${w}x${h}`, () => {
      for (const t of PROGRESS) {
        assertFramed(projectSubjectBox(path(t), w, h, centre, half), 'shipped', t, w, h);
      }
    });
  }
});
