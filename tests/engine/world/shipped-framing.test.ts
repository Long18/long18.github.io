import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { createShippedCameraPath, shippedSubjectBounds } from '../../../src/engine/stages/shipped/shipped-camera';
import { SHELF, shelfBoardX } from '../../../src/engine/world/sets/shipped/shipped-shelf-layout';
import { assertFramed, PROGRESS, projectPoints, projectSubjectBox, VIEWPORTS, worldBox } from './framing-helpers';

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

  it('draws a cover at least 170 px wide at 1440 so it is recognisable', () => {
    const x = shelfBoardX(0, 3);
    const y = SHELF.y + 0.06 + SHELF.boardH / 2;
    const box = projectPoints(path(1), 1440, 900, [
      new Vector3(x - SHELF.boardW / 2, y, SHELF.z),
      new Vector3(x + SHELF.boardW / 2, y, SHELF.z),
    ]);
    expect(box.maxX - box.minX).toBeGreaterThanOrEqual(170);
  });
});
