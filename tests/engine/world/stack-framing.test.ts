import { Vector3 } from 'three';
import { describe, it } from 'vitest';

import { stackCameraPath, stackSubjectBounds } from '../../../src/engine/stages/stack/stack-camera';
import { assertFramed, PROGRESS, projectPoints, VIEWPORTS } from './framing-helpers';

// The bowl is round: sample its rim at the floor and at the top of the pile instead of a square box.
const b = stackSubjectBounds();
const ring = (y: number) =>
  Array.from({ length: 24 }, (_, i) => new Vector3(Math.cos((i / 24) * Math.PI * 2) * b.x1, y, Math.sin((i / 24) * Math.PI * 2) * b.z1));
const subject = [...ring(b.y0), ...ring(b.y1)];

describe('stack framing (Q10, Q11, design 16)', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`centres the basin in the free area at ${w}x${h}`, () => {
      for (const t of PROGRESS) {
        assertFramed(projectPoints(stackCameraPath(t), w, h, subject), 'stack', t, w, h);
      }
    });
  }
});
