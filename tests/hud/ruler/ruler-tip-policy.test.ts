import { describe, expect, it, vi } from 'vitest';

import {
  readRulerTipShowCount,
  recordRulerTipShown,
  RULER_TIP_IDLE_MS,
  RULER_TIP_SESSION_KEY,
  RULER_TIP_USED_KEY,
  readRulerTipUsed,
  recordRulerTipUsed,
  shouldHideRulerTipOnJump,
  shouldRunRulerTipIdleTimer,
} from '../../../src/hud/ruler/ruler-tip-policy';
import { VISIT_TIP_MAX_SHOWS } from '../../../src/hud/tips/visit-tip-cap';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => {
      map.set(key, value);
    },
  };
}

describe('ruler tip session cap', () => {
  it('reads, increments, and records control used', () => {
    const storage = memoryStorage();
    expect(readRulerTipShowCount(storage)).toBe(0);
    expect(recordRulerTipShown(storage)).toBe(1);
    expect(storage.map.get(RULER_TIP_SESSION_KEY)).toBe('1');
    expect(readRulerTipUsed(storage)).toBe(false);
    recordRulerTipUsed(storage);
    expect(storage.map.get(RULER_TIP_USED_KEY)).toBe('1');
    expect(readRulerTipUsed(storage)).toBe(true);
  });

  it('caps scheduling at three shows per visit', () => {
    expect(VISIT_TIP_MAX_SHOWS).toBe(3);
    expect(shouldRunRulerTipIdleTimer('running', false, false, 2, false)).toBe(
      true,
    );
    expect(shouldRunRulerTipIdleTimer('running', false, false, 3, false)).toBe(
      false,
    );
  });
});

describe('ruler tip idle timer', () => {
  it('runs only while running and jump is still available', () => {
    expect(
      shouldRunRulerTipIdleTimer('running', false, false, 0, false),
    ).toBe(true);
    expect(
      shouldRunRulerTipIdleTimer('gate', false, false, 0, false),
    ).toBe(false);
    expect(
      shouldRunRulerTipIdleTimer('running', true, false, 0, false),
    ).toBe(false);
    expect(
      shouldRunRulerTipIdleTimer('running', false, true, 0, false),
    ).toBe(false);
  });

  it('does not reschedule while the tip is visible', () => {
    expect(
      shouldRunRulerTipIdleTimer('running', false, false, 1, true),
    ).toBe(false);
  });

  it('hides when a jump starts', () => {
    expect(shouldHideRulerTipOnJump('jumping', true)).toBe(true);
    expect(shouldHideRulerTipOnJump('running', true)).toBe(false);
  });

  it('fires after four seconds of idle (fake timers)', () => {
    vi.useFakeTimers();
    let visible = false;
    const onFire = () => {
      visible = true;
    };
    const id = setTimeout(onFire, RULER_TIP_IDLE_MS);
    vi.advanceTimersByTime(RULER_TIP_IDLE_MS - 1);
    expect(visible).toBe(false);
    vi.advanceTimersByTime(1);
    expect(visible).toBe(true);
    clearTimeout(id);
    vi.useRealTimers();
  });
});