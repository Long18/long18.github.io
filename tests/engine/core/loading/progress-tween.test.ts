import { describe, expect, it } from 'vitest';

import { createProgressTween } from '../../../../src/engine/core/loading/progress-tween';

describe('progress tween', () => {
  it('never moves backward when the target drops', () => {
    const tween = createProgressTween({ timeConstantSec: 0.1 });
    tween.step(0.1, 60);
    const mid = tween.value();
    tween.step(0.1, 40);
    expect(tween.value()).toBeGreaterThanOrEqual(mid);
  });

  it('reaches the target with enough time', () => {
    const tween = createProgressTween({ timeConstantSec: 0.05 });
    for (let i = 0; i < 120; i += 1) tween.step(1 / 60, 100);
    expect(tween.value()).toBe(100);
  });

  it('advances similarly at different frame rates', () => {
    const fast = createProgressTween({ timeConstantSec: 0.2 });
    const slow = createProgressTween({ timeConstantSec: 0.2 });
    for (let i = 0; i < 30; i += 1) fast.step(1 / 120, 50);
    slow.step(0.25, 50);
    expect(fast.value()).toBeCloseTo(slow.value(), 0);
  });

  it('counts up from zero to one hundred', () => {
    const tween = createProgressTween({ timeConstantSec: 0.15 });
    let prev = 0;
    for (let i = 0; i < 200; i += 1) {
      tween.step(1 / 60, 100);
      expect(tween.value()).toBeGreaterThanOrEqual(prev);
      prev = tween.value();
    }
    expect(prev).toBe(100);
  });
});