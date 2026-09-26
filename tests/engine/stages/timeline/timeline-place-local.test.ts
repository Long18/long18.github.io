import { describe, expect, it } from 'vitest';
import { timelineLocalForPlace } from '../../../../src/engine/stages/timeline/timeline-place-local';
import { timelineConfigBase } from '../../../../src/engine/stages/timeline/timeline-config';

describe('timelineLocalForPlace', () => {
  it('maps place indices across the entry beat window', () => {
    const { entryFrom, entryTo } = timelineConfigBase.beats;
    expect(timelineLocalForPlace(0, 4)).toBe(entryFrom);
    expect(timelineLocalForPlace(3, 4)).toBe(entryTo);
    expect(timelineLocalForPlace(1, 4)).toBeCloseTo(entryFrom + (entryTo - entryFrom) / 3);
  });
});