import { describe, it } from 'vitest';

import { playerCameraPath } from '../../../src/engine/stages/player/player-camera';
import { PLAYER_BOARD, PLAYER_PODIUM } from '../../../src/engine/world/sets/player/player-layout';
import { assertFramed, assertWhole, PROGRESS, projectSubjectBox, VIEWPORTS, worldBox } from './framing-helpers';

// Focal subject: hero on the podium and the YRS board; the mates stand behind the hero and only have to stay in frame.
const subject = worldBox([PLAYER_PODIUM.x - 0.8, 0, PLAYER_BOARD.z - 0.7], [PLAYER_BOARD.x + 0.95, 2.4, PLAYER_PODIUM.z + 1.4]);
const mates = worldBox([PLAYER_PODIUM.x - 1.95, 0, PLAYER_PODIUM.z - 0.2], [PLAYER_PODIUM.x - 0.3, 1.6, PLAYER_PODIUM.z + 1.4]);

describe('player framing (Q10, Q11, design 16)', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`centres the group in the free area at ${w}x${h}`, () => {
      for (const t of PROGRESS) {
        const shot = playerCameraPath(t);
        assertFramed(projectSubjectBox(shot, w, h, subject.centre, subject.half), 'player', t, w, h);
        // The mates trail the hero in until t = 0.9, then stand beside it.
        if (t >= 0.9) assertWhole(projectSubjectBox(shot, w, h, mates.centre, mates.half), 'player', t, w, h);
      }
    });
  }
});
