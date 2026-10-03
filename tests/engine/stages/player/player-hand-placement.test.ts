import { describe, expect, it } from 'vitest';

import { layoutFrame } from '../../../../src/engine/stages/player/player-view-pose';
import {
  playerHandAlongOffset,
  playerHandGroupScale,
  playerHandWorldLength,
  PRIMITIVE_PLAYER_HAND_REACH,
  PRIMITIVE_PLAYER_HAND_WRIST_TIP,
} from '../../../../src/engine/stages/player/player-hand-placement';
import { getPlayerConfig } from '../../../../src/engine/stages/player/player-config';
import {
  PLAYER_SLEEVE_LENGTH_SHARE,
  sleeveLengthForHand,
} from '../../../../src/engine/stages/player/subjects/hand-sleeve-mesh';
import { PerspectiveCamera } from 'three';

describe('Stage 1 player hand placement (Port player.js)', () => {
  const config = getPlayerConfig('high');

  it('world hand length is handLenShare times layout unit', () => {
    const camera = new PerspectiveCamera(30, 16 / 9, 0.1, 100);
    const { unit } = layoutFrame(camera);
    const world = playerHandWorldLength(config.hands.handLenShare, unit);
    expect(world).toBeCloseTo(config.hands.handLenShare * unit, 8);
    expect(config.hands.handLenShare).toBe(0.2);
  });

  it('group scale is world length divided by native wrist-to-tip', () => {
    const native = 0.11;
    const world = 1.4;
    expect(playerHandGroupScale(world, native)).toBeCloseTo(world / native, 8);
  });

  it('primitive sleeve length is six native hand lengths on the stand-in', () => {
    const sleeve = sleeveLengthForHand(PRIMITIVE_PLAYER_HAND_WRIST_TIP, PLAYER_SLEEVE_LENGTH_SHARE);
    expect(sleeve).toBeCloseTo(PRIMITIVE_PLAYER_HAND_WRIST_TIP * 6, 8);
    expect(sleeve / PRIMITIVE_PLAYER_HAND_WRIST_TIP).toBe(PLAYER_SLEEVE_LENGTH_SHARE);
  });

  it('primitive reach share is between 0.35 and 0.55', () => {
    expect(PRIMITIVE_PLAYER_HAND_REACH).toBeGreaterThan(0.35);
    expect(PRIMITIVE_PLAYER_HAND_REACH).toBeLessThan(0.55);
  });

  it('along-offset combines tip gap in view widths and reach share', () => {
    const viewW = 10;
    const offset = playerHandAlongOffset(
      viewW,
      config.hands.tipGap[0],
      config.hands.tipEnd,
      0,
      0.42,
      2,
    );
    expect(offset).toBeCloseTo(config.hands.tipGap[0] * viewW + 0.42 * 2, 8);
  });
});