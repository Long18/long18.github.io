import { describe, expect, it } from 'vitest';

import {
  createStageEnterHold,
  ENTER_HOLD_MAX_MS,
  FIRST_LINE_ARRIVE_MS,
} from '../../../src/engine/core/stage-enter-hold';

describe('stage enter hold (Q1)', () => {
  it('blocks until the first line window elapses', () => {
    const hold = createStageEnterHold();
    hold.enter(0);
    hold.step(FIRST_LINE_ARRIVE_MS - 1);
    expect(hold.blocking()).toBe(true);
    hold.step(1);
    expect(hold.blocking()).toBe(false);
  });

  it('never blocks longer than the guard cap', () => {
    const hold = createStageEnterHold();
    hold.enter(2);
    hold.step(ENTER_HOLD_MAX_MS);
    expect(hold.blocking()).toBe(false);
  });
});