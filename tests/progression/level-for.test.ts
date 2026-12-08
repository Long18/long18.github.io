import { describe, expect, it } from 'vitest';

import { levelFor } from '../../src/progression/level-for';

const LEVELS = [
  { level: 1, xp_required: 0, title: 'Visitor' },
  { level: 2, xp_required: 100, title: 'Player' },
  { level: 3, xp_required: 250, title: 'Explorer' },
];

describe('levelFor', () => {
  it('reads the level reached and the share of the way to the next', () => {
    expect(levelFor(LEVELS, 0)).toEqual({ current: LEVELS[0], next: LEVELS[1], share: 0 });
    expect(levelFor(LEVELS, 175)).toEqual({ current: LEVELS[1], next: LEVELS[2], share: 0.5 });
    expect(levelFor(LEVELS, 100).current?.title).toBe('Player');
  });

  it('fills the bar at the last level', () => {
    expect(levelFor(LEVELS, 900)).toEqual({ current: LEVELS[2], next: null, share: 1 });
  });

  it('reads nothing without levels', () => {
    expect(levelFor([], 40)).toEqual({ current: null, next: null, share: 0 });
  });
});
