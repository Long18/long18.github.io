import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';

import { playerCameraPath } from '../../../src/engine/stages/player/player-camera';
import { PLAYER_BOARD, PLAYER_PODIUM } from '../../../src/engine/world/sets/player/player-layout';
import {
  assertSubjectFramed,
  freeAreaRect,
  projectSubjectBox,
} from './framing-helpers';

const focusX = (PLAYER_PODIUM.x + PLAYER_BOARD.x) * 0.5;
const focusZ = (PLAYER_PODIUM.z + PLAYER_BOARD.z) * 0.5;
const SUBJECT = new Vector3(focusX, 1.12, focusZ);
const HALF = new Vector3(2.6, 1.7, 2.4);

const VIEWPORTS = [
  { w: 1440, h: 900 },
  { w: 500, h: 900 },
] as const;

describe('player framing', () => {
  for (const { w, h } of VIEWPORTS) {
    it(`keeps the podium and board in the free area at ${w}x${h}`, () => {
      const free = freeAreaRect(w, h);
      for (const t of [0, 0.5, 1]) {
        const shot = playerCameraPath(t);
        const box = projectSubjectBox(shot, w, h, SUBJECT, HALF);
        expect(() => assertSubjectFramed(box, free)).not.toThrow();
      }
    });
  }
});