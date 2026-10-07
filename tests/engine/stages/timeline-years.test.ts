import { describe, expect, it } from 'vitest';

import { activeEntryIndex } from '../../../src/engine/stages/timeline/timeline-scrub';
import { timelineConfigBase } from '../../../src/engine/stages/timeline/timeline-config';

const beats = timelineConfigBase.beats;

describe('timeline year highlight', () => {
  it('steps the active year across the entry window', () => {
    expect(activeEntryIndex(0.1, 4, beats)).toBe(0);
    expect(activeEntryIndex(0.5, 4, beats)).toBe(2);
    expect(activeEntryIndex(0.9, 4, beats)).toBe(3);
  });
});
