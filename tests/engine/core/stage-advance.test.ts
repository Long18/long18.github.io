import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { Experience } from '../../../src/engine/core/experience';

function runningExperience(): Experience {
  const exp = new Experience('high', { fastVisit: true, viewportHeight: 900 });
  exp.apply({ type: 'sceneReady' });
  for (let i = 0; i < 600 && exp.snapshot().phase === 'loading'; i += 1) exp.step(16.7);
  exp.apply({ type: 'holdStart' });
  for (let i = 0; i < 200 && exp.snapshot().phase !== 'running'; i += 1) exp.step(16.7);
  expect(exp.snapshot().phase).toBe('running');
  return exp;
}

function wheelUntilStill(exp: Experience): void {
  for (let i = 0; i < 400; i += 1) {
    exp.apply({ type: 'scrollBy', delta: 24 });
    exp.step(16.7);
  }
}

function settle(exp: Experience, frames: number): void {
  for (let i = 0; i < frames; i += 1) exp.step(16.7);
}

describe('stage advance', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
  });
  afterEach(() => vi.useRealTimers());

  it('leaves a hold stage once its hold completes', () => {
    const exp = runningExperience();
    wheelUntilStill(exp);
    expect(exp.snapshot().stageId).toBe('1');
    expect(exp.snapshot().gate).not.toBeNull();
    exp.apply({ type: 'holdStart' });
    for (let i = 0; i < 200; i += 1) {
      exp.step(16.7);
      vi.advanceTimersByTime(17);
    }
    exp.apply({ type: 'holdEnd' });
    settle(exp, 400);
    expect(exp.snapshot().stageId).toBe('2');
  });

  it('takes the wheel again on the next stage when the hold control unmounts before its release arrives', () => {
    const exp = runningExperience();
    wheelUntilStill(exp);
    exp.apply({ type: 'holdStart' });
    for (let i = 0; i < 600 && exp.snapshot().stageId === '1'; i += 1) {
      exp.step(16.7);
      vi.advanceTimersByTime(17);
    }
    expect(exp.snapshot().stageId).toBe('2');
    settle(exp, 100);
    wheelUntilStill(exp);
    wheelUntilStill(exp);
    expect(exp.snapshot().stageId).toBe('3');
  });

  it('leaves the auto stage without any input once its end is reached', () => {
    const exp = runningExperience();
    exp.apply({ type: 'jumpTo', stageId: '4' });
    settle(exp, 100);
    wheelUntilStill(exp);
    settle(exp, 600);
    expect(exp.snapshot().stageId).toBe('5');
  });

  it('shows the hold gate only on stages that end on a hold, not on the run or auto stages', () => {
    const exp = runningExperience();
    const gatesOn = new Set<string>();
    const wheel = () => {
      for (let i = 0; i < 400; i += 1) {
        exp.apply({ type: 'scrollBy', delta: 24 });
        exp.step(16.7);
        const snap = exp.snapshot();
        if (snap.gate) gatesOn.add(snap.stageId);
      }
    };
    const hold = () => {
      exp.apply({ type: 'holdStart' });
      for (let i = 0; i < 200; i += 1) {
        exp.step(16.7);
        vi.advanceTimersByTime(17);
      }
      exp.apply({ type: 'holdEnd' });
      settle(exp, 400);
    };
    wheel();
    hold();
    expect(exp.snapshot().stageId).toBe('2');
    wheel();
    wheel();
    expect(exp.snapshot().stageId).toBe('3');
    hold();
    expect(exp.snapshot().stageId).toBe('4');
    wheel();
    wheel();
    expect([...gatesOn].sort()).toEqual(['1', '3']);
  });
});
