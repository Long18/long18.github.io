import { describe, expect, it } from 'vitest';

import {
  beatActive,
  beatWindow,
  shippedCardIndex,
  steppedIndex,
} from '../../../src/engine/stages/beat-window';

describe('beat windows', () => {
  it('ramps across a window and clamps outside it', () => {
    expect(beatWindow(0.25, 0.2, 0.4)).toBeCloseTo(0.25);
    expect(beatWindow(0, 0.2, 0.4)).toBe(0);
    expect(beatWindow(1, 0.2, 0.4)).toBe(1);
  });

  it('treats the end as exclusive', () => {
    expect(beatActive(0.38, 0.15, 0.38)).toBe(false);
    expect(beatActive(0.2, 0.15, 0.38)).toBe(true);
  });

  it('picks the shipped card and the timeline step from local progress', () => {
    expect(shippedCardIndex(0)).toBe(0);
    expect(shippedCardIndex(0.5)).toBe(1);
    expect(shippedCardIndex(0.9)).toBe(2);
    expect(steppedIndex(0.1, 4)).toBe(0);
    expect(steppedIndex(0.9, 4)).toBe(3);
  });
});
