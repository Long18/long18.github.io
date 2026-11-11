import { describe, it } from 'vitest';

import { playerCameraPath } from '../../../src/engine/stages/player/player-camera';
import { ORBIT } from '../../../src/engine/world/sets/player/player-orbit-pose';
import { PLAYER_PODIUM } from '../../../src/engine/world/sets/player/player-layout';
import { assertFramed, assertWhole, PROGRESS, projectSubjectBox, VIEWPORTS, worldBox } from './framing-helpers';

// Focal subject: Zero's hand with the skill coins around it (the board and the mates are gone, D41).
const subject = worldBox([PLAYER_PODIUM.x - 0.7, 1.2, PLAYER_PODIUM.z - 0.4], [PLAYER_PODIUM.x + 0.7, 2.5, PLAYER_PODIUM.z + 0.5]);
const ring = worldBox(
  [PLAYER_PODIUM.x - ORBIT.radius - ORBIT.coin / 2, ORBIT.y - 0.3, PLAYER_PODIUM.z - ORBIT.radius - ORBIT.coin / 2],
  [PLAYER_PODIUM.x + ORBIT.radius + ORBIT.coin / 2, ORBIT.y + 0.3, PLAYER_PODIUM.z + ORBIT.radius + ORBIT.coin / 2],
);

describe('player framing (Q10, Q11, design 16)', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`centres the group in the free area at ${w}x${h}`, () => {
      for (const t of PROGRESS) {
        const shot = playerCameraPath(t);
        assertFramed(projectSubjectBox(shot, w, h, subject.centre, subject.half), 'player', t, w, h);
        // The ring opens from t = 0.3 and stays whole once it has.
        if (t >= 0.5) assertWhole(projectSubjectBox(shot, w, h, ring.centre, ring.half), 'player', t, w, h);
      }
    });
  }
});
