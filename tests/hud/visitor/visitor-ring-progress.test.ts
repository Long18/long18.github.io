import { describe, expect, it } from 'vitest';

import {
  levelXpFloor,
  visitorRingProgress,
} from '../../../src/hud/visitor/visitor-ring-progress';

describe('visitorRingProgress', () => {
  it('maps xp between level floors to a 0–100 ring value', () => {
    expect(levelXpFloor(2)).toBe(100);
    expect(visitorRingProgress(150, 2, 250)).toBe(33);
    expect(visitorRingProgress(100, 2, 250)).toBe(0);
    expect(visitorRingProgress(250, 2, 250)).toBe(100);
  });

  it('returns 100 at the level cap', () => {
    expect(visitorRingProgress(2000, 6, 0)).toBe(100);
  });
});