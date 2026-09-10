import { describe, expect, it } from 'vitest';

import { STAGES } from '../../../src/content/stages';
import { toSegment } from '../../../src/engine/stages/empty-stage';

describe('toSegment', () => {
  it('maps every content row to a segment', () => {
    const segments = STAGES.map((stage) => toSegment(stage));
    expect(segments.map((s) => s.id)).toEqual(STAGES.map((s) => s.id));
    expect(segments.map((s) => s.length)).toEqual(STAGES.map((s) => s.lengthVh));
  });

  it('reaches end state from enter plus a full scrub', () => {
    const segment = toSegment(STAGES[1]);
    expect(() => {
      segment.enter();
      segment.scrub(1);
    }).not.toThrow();
  });

  it('attaches hold gates to hold stages and press-start', () => {
    const pressStart = toSegment(STAGES[0]);
    expect(pressStart.kind).toBe('gate');
    expect(pressStart.gate).toEqual({ kind: 'hold', duration: 1.5 });

    const shipped = toSegment(STAGES[2]);
    expect(shipped.gate).toEqual({ kind: 'hold', duration: 1.5 });
  });

  it('maps runs-on stages to auto gates', () => {
    const player = toSegment(STAGES[1]);
    expect(player.gate).toEqual({ kind: 'auto', threshold: 0.99 });
  });
});