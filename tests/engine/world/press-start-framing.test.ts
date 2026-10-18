import { describe, it } from 'vitest';

import { pressStartCameraPath } from '../../../src/engine/stages/press-start/press-start-camera';
import { assertFramed, PROGRESS, projectSubjectBox, VIEWPORTS, worldBox } from './framing-helpers';

// Pedestal, trio and the crowd arc around it.
const { centre, half } = worldBox([-2.5, 0, -4.8], [2.5, 2.4, 1.3]);

describe('press-start framing (Q10, Q11, design 16)', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`keeps the pedestal trio and crowd in the free area at ${w}x${h}`, () => {
      for (const t of PROGRESS) {
        assertFramed(projectSubjectBox(pressStartCameraPath(t), w, h, centre, half), 'press-start', t, w, h);
      }
    });
  }
});
