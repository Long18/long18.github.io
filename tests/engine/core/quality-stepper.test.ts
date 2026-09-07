import { describe, expect, it } from 'vitest';
import { createQualityStepper } from '../../../src/engine/core/quality/quality-stepper';

function feed(stepper: ReturnType<typeof createQualityStepper>, frameMs: number, count: number) {
  for (let i = 0; i < count; i += 1) {
    stepper.sample(frameMs);
  }
}

describe('createQualityStepper', () => {
  it('keeps the initial tier until the window is full', () => {
    const stepper = createQualityStepper({ initial: 'high' });
    feed(stepper, 30, 59);
    expect(stepper.tier()).toBe('high');
  });

  it('steps down one tier when the window average is above 22 ms', () => {
    const stepper = createQualityStepper({ initial: 'high' });
    feed(stepper, 25, 60);
    expect(stepper.tier()).toBe('medium');
  });

  it('steps up one tier when the window average is below 12 ms', () => {
    const stepper = createQualityStepper({ initial: 'medium' });
    feed(stepper, 10, 60);
    expect(stepper.tier()).toBe('high');
  });

  it('does not step when the average sits between the thresholds', () => {
    const stepper = createQualityStepper({ initial: 'medium' });
    feed(stepper, 16, 60);
    expect(stepper.tier()).toBe('medium');
  });

  it('stays at low when already at the lowest tier', () => {
    const stepper = createQualityStepper({ initial: 'low' });
    feed(stepper, 40, 60);
    expect(stepper.tier()).toBe('low');
  });

  it('stays at high when already at the highest tier', () => {
    const stepper = createQualityStepper({ initial: 'high' });
    feed(stepper, 8, 60);
    expect(stepper.tier()).toBe('high');
  });

  it('enforces a 180-frame cooldown and clears history after a tier change', () => {
    const stepper = createQualityStepper({ initial: 'high' });
    feed(stepper, 25, 60);
    expect(stepper.tier()).toBe('medium');

    feed(stepper, 25, 60);
    expect(stepper.tier()).toBe('medium');

    feed(stepper, 25, 120);
    expect(stepper.tier()).toBe('medium');

    feed(stepper, 25, 60);
    expect(stepper.tier()).toBe('low');
  });
});