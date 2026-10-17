import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createHold } from '../../../src/engine/core/gates/hold';
import { gateVisible } from '../../../src/engine/core/gates/gate-visible';

describe('hold timing (Q7)', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('reverses release over 0.25 s', () => {
    const hold = createHold({ duration: 3 });
    hold.press();
    hold.step(1);
    expect(hold.progress).toBeCloseTo(1 / 3, 3);
    hold.release();
    hold.step(0.125);
    expect(hold.progress).toBeGreaterThan(0);
    hold.step(0.125);
    expect(hold.progress).toBe(0);
  });

  it('resumes within 500 ms after a full unwind', () => {
    const hold = createHold({ duration: 1 });
    hold.press();
    hold.step(0.5);
    const mid = hold.progress;
    hold.release();
    hold.step(0.25);
    expect(hold.progress).toBe(0);
    vi.setSystemTime(100);
    hold.press();
    expect(hold.progress).toBeCloseTo(mid, 3);
  });

  it('hides the gate below 90% and shows above 95%', () => {
    expect(gateVisible(false, 0.94)).toBe(false);
    expect(gateVisible(false, 0.96)).toBe(true);
    expect(gateVisible(true, 0.91)).toBe(true);
    expect(gateVisible(true, 0.89)).toBe(false);
  });
});