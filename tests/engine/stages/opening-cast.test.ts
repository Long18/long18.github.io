import { describe, expect, it } from 'vitest';

import { playerCameraPath, playerFrame } from '../../../src/engine/stages/player/player-camera';
import { playerStage } from '../../../src/engine/stages/player/player-stage';

describe('player stage (Zero hand, D41)', () => {
  it('has no jelly cast: the hands and the coins live in the world set', () => {
    expect(playerStage.cast).toBeUndefined();
  });
  it('scrubs Zero\'s baked clips from frame 0 to 390 over the stage, and back when scrolled back', () => {
    expect(playerFrame(0)).toBe(0);
    expect(playerFrame(1)).toBeCloseTo(389.9, 1);
    expect(playerFrame(0.3)).toBeLessThan(playerFrame(0.6));
  });
  it('follows camera_1.glb: it starts at the first key looking along -x and ends near the last scrolled key', () => {
    const start = playerCameraPath(0);
    expect(start.position[0]).toBeCloseTo(1.1827, 3);
    expect(start.position[2]).toBeCloseTo(0.3921, 3);
    expect(start.target[0]).toBeLessThan(start.position[0]); // the first key looks towards -x
    const end = playerCameraPath(1);
    expect(end.position[2]).toBeCloseTo(1.4123, 1);
    expect(end.target[2]).toBeLessThan(end.position[2]); // by then it looks towards -z
  });
});
