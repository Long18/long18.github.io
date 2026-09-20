import { describe, expect, it } from 'vitest';

import { STAGES } from '../../src/content/stages';
import { beatsForStage, STAGE_TEXT_BEATS } from '../../src/panels/stage-text-beats';

describe('stage text beats', () => {
  it('covers every catalog stage id', () => {
    for (const stage of STAGES) {
      const beats = beatsForStage(stage.id);
      expect(beats.length).toBeGreaterThan(0);
      expect(STAGE_TEXT_BEATS[stage.id]).toEqual(beats);
    }
  });

  it('matches shipped card windows from spec', () => {
    const shipped = beatsForStage('shipped').filter((b) => b.kind === 'shipped-card');
    expect(shipped.map((b) => [b.start, b.end])).toEqual([
      [0.15, 0.38],
      [0.38, 0.62],
      [0.62, 1],
    ]);
  });
});