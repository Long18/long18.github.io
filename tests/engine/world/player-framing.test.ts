import { describe, it } from 'vitest';

import { playerCameraPath } from '../../../src/engine/stages/player/player-camera';
import { PLAYER_PODIUM } from '../../../src/engine/world/sets/player/player-layout';
import { PROGRESS, projectSubjectBox, VIEWPORTS, worldBox } from './framing-helpers';

// Focal subject: Zero's hand with the skill coins around it (the board and the mates are gone, D41).
const subject = worldBox([PLAYER_PODIUM.x - 0.7, 1.2, PLAYER_PODIUM.z - 0.4], [PLAYER_PODIUM.x + 0.7, 2.5, PLAYER_PODIUM.z + 0.5]);

// Zero's hero has the hand reach in from the right edge: it may be cropped there, but most of it must be on screen.
describe('player framing (Q10, Q11, design 16)', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`keeps the reaching hand on screen at ${w}x${h}`, () => {
      for (const t of PROGRESS) {
        const box = projectSubjectBox(playerCameraPath(t), w, h, subject.centre, subject.half);
        const visibleX = Math.min(box.maxX, w) - Math.max(box.minX, 0);
        const visibleY = Math.min(box.maxY, h) - Math.max(box.minY, 0);
        if (visibleX < (box.maxX - box.minX) * 0.5) throw new Error(`player t=${t} ${w}x${h}: less than half of the hand is on screen`);
        if (visibleY < (box.maxY - box.minY) * 0.8) throw new Error(`player t=${t} ${w}x${h}: the hand is cut off vertically`);
      }
    });
  }
});
