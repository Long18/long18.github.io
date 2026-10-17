import { describe, expect, it } from 'vitest';

import { timelineCurrentRows } from '../../src/panels/timeline-current-rows';

// list is newest first; 2018 is an education-only sign
const rows = [2025, 2024, 2022, 2022];
const signs = [2018, 2022, 2024, 2025];

describe('timelineCurrentRows', () => {
  it('start: the first sign is active from t = 0', () => {
    expect(timelineCurrentRows([2024, 2020, 2018], [2018, 2020, 2024], 0)).toEqual([false, false, true]);
    expect(timelineCurrentRows(rows, signs, 0)).toEqual([false, false, true, true]);
  });
  it('mid: follows the sign the runner has reached', () => {
    expect(timelineCurrentRows(rows, signs, 0.4)).toEqual([false, false, true, true]);
    expect(timelineCurrentRows(rows, signs, 0.65)).toEqual([false, true, false, false]);
  });
  it('end: the newest row', () => {
    expect(timelineCurrentRows(rows, signs, 1)).toEqual([true, false, false, false]);
  });
  it('marks nothing without rows or signs', () => {
    expect(timelineCurrentRows([], signs, 0.5)).toEqual([]);
    expect(timelineCurrentRows(rows, [], 0.5)).toEqual([false, false, false, false]);
  });
});
