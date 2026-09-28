import { describe, expect, it } from 'vitest';

import { gradeLookForPlayer } from '../../../../src/engine/stages/player/player-grade-look';
import { playerConfigBase } from '../../../../src/engine/stages/player/player-config';

describe('gradeLookForPlayer', () => {
  it('ramps exit exposure and contrast between 70% and 88%', () => {
    const early = gradeLookForPlayer(0.69, 1, playerConfigBase.beats, 0, 0.32);
    const mid = gradeLookForPlayer(0.79, 1, playerConfigBase.beats, 0.2, 0.32);
    expect(early.exposure).toBeCloseTo(1, 2);
    expect(mid.exposure).toBeLessThan(0.9);
    expect(mid.contrast).toBeGreaterThan(1.2);
    expect(mid.tintAmount).toBeGreaterThan(0);
  });

  it('eases saturation in over the colour seep timer', () => {
    const start = gradeLookForPlayer(0, 0, playerConfigBase.beats, 0, 0.32);
    const full = gradeLookForPlayer(0, 1, playerConfigBase.beats, 0, 0.32);
    expect(start.saturation).toBeLessThan(full.saturation);
    expect(full.saturation).toBeCloseTo(1, 2);
  });
});