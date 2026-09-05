import { describe, expect, it, vi } from 'vitest';

import {
  autoGate,
  autoGateMet,
  clickGate,
  clickGateMet,
  createHold,
  gateVisible,
  holdGate,
} from '../../../src/engine/core/gates';

describe('gate kinds', () => {
  it('hold gate carries duration', () => {
    expect(holdGate(1.5)).toEqual({ kind: 'hold', duration: 1.5 });
  });

  it('click gate is marked click', () => {
    expect(clickGate()).toEqual({ kind: 'click' });
  });

  it('auto gate met at threshold', () => {
    const gate = autoGate(0.98);
    expect(autoGateMet(0.97, gate)).toBe(false);
    expect(autoGateMet(0.98, gate)).toBe(true);
    expect(autoGateMet(1, gate)).toBe(true);
  });

  it('click gate met only when clicked', () => {
    expect(clickGateMet(false)).toBe(false);
    expect(clickGateMet(true)).toBe(true);
  });
});

describe('gateVisible', () => {
  it('shows above 0.95', () => {
    expect(gateVisible(false, 0.951)).toBe(true);
    expect(gateVisible(false, 0.96)).toBe(true);
  });

  it('hides below 0.90', () => {
    expect(gateVisible(true, 0.899)).toBe(false);
    expect(gateVisible(true, 0.85)).toBe(false);
  });

  it('keeps previous in the hysteresis band', () => {
    expect(gateVisible(true, 0.92)).toBe(true);
    expect(gateVisible(false, 0.92)).toBe(false);
    expect(gateVisible(true, 0.9)).toBe(true);
    expect(gateVisible(false, 0.95)).toBe(false);
  });
});

describe('createHold', () => {
  it('rises linearly while held', () => {
    const hold = createHold({ duration: 1 });
    hold.press();
    hold.step(0.25);
    expect(hold.progress).toBeCloseTo(0.25, 5);
    hold.step(0.25);
    expect(hold.progress).toBeCloseTo(0.5, 5);
  });

  it('does not advance when not pressed', () => {
    const hold = createHold({ duration: 1 });
    hold.step(0.5);
    expect(hold.progress).toBe(0);
  });

  it('runs back over 0.4 s after an incomplete release', () => {
    const hold = createHold({ duration: 1 });
    hold.press();
    hold.step(0.5);
    expect(hold.progress).toBeCloseTo(0.5, 5);
    hold.release();
    hold.step(0.2);
    expect(hold.progress).toBeCloseTo(0.25, 5);
    hold.step(0.2);
    expect(hold.progress).toBe(0);
  });

  it('drops to 0 instantly with reduced motion on release', () => {
    const onCancel = vi.fn();
    const hold = createHold({ duration: 1, reducedMotion: true, onCancel });
    hold.press();
    hold.step(0.4);
    hold.release();
    expect(hold.progress).toBe(0);
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('fires onCancel once per incomplete release', () => {
    const onCancel = vi.fn();
    const hold = createHold({ duration: 1, onCancel });
    hold.press();
    hold.step(0.3);
    hold.release();
    expect(onCancel).toHaveBeenCalledTimes(1);
    hold.step(0.4);
    hold.press();
    hold.step(0.2);
    hold.release();
    expect(onCancel).toHaveBeenCalledTimes(2);
  });

  it('resumes from current progress when pressed within 0.5 s of release', () => {
    const hold = createHold({ duration: 1 });
    hold.press();
    hold.step(0.8);
    hold.release();
    hold.step(0.1);
    expect(hold.progress).toBeCloseTo(0.6, 5);
    hold.press();
    hold.step(0.1);
    expect(hold.progress).toBeCloseTo(0.7, 5);
  });

  it('fires onComplete once and stays at 1 until reset', () => {
    const onComplete = vi.fn();
    const hold = createHold({ duration: 1, onComplete });
    hold.press();
    hold.step(1);
    expect(hold.progress).toBe(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
    hold.step(1);
    hold.release();
    hold.press();
    hold.step(0.5);
    expect(hold.progress).toBe(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
    hold.reset();
    expect(hold.progress).toBe(0);
  });

  it('does not call onCancel when hold completes', () => {
    const onCancel = vi.fn();
    const onComplete = vi.fn();
    const hold = createHold({ duration: 0.5, onCancel, onComplete });
    hold.press();
    hold.step(0.5);
    hold.release();
    expect(onCancel).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});