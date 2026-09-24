import { describe, expect, it } from 'vitest';

import {
  BED_FADE_IN_S,
  BED_FADE_OUT_S,
  bedsForStage,
  holdCrossfadeBeds,
  holdMoodCrossfade,
  nextStageAfterHold,
} from '../../../../src/engine/audio/stage-beds';

describe('stage beds', () => {
  it('maps stages to bed sets', () => {
    expect(bedsForStage('press-start')).toEqual([{ id: 'gate', share: 1 }]);
    expect(bedsForStage('player')).toEqual([{ id: 's1', share: 1 }]);
    expect(bedsForStage('shipped')).toEqual([{ id: 's23', share: 1 }]);
    expect(bedsForStage('explore')).toEqual([
      { id: 's45', share: 0.6 },
      { id: 's5', share: 1 },
    ]);
  });

  it('uses spec fade constants', () => {
    expect(BED_FADE_OUT_S).toBe(1.5);
    expect(BED_FADE_IN_S).toBe(2);
  });

  it('crossfades only mood-changing holds', () => {
    expect(holdMoodCrossfade('press-start', 'player')).toBe(true);
    expect(holdMoodCrossfade('stack', 'timeline')).toBe(true);
    expect(holdMoodCrossfade('shipped', 'stack')).toBe(false);
    expect(nextStageAfterHold('stack')).toBe('timeline');
    const half = holdCrossfadeBeds('press-start', 'player', 0.5);
    expect(half.find((b) => b.id === 'gate')?.share).toBeCloseTo(0.5);
    expect(half.find((b) => b.id === 's1')?.share).toBeCloseTo(0.5);
  });
});