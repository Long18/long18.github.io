import { describe, expect, it, vi } from 'vitest';

import {
  canShowGateTipAgain,
  GATE_TIP_IDLE_MS,
  GATE_TIP_MAX_SHOWS,
  GATE_TIP_SESSION_KEY,
  gateTipGestureActive,
  readGateTipShowCount,
  recordGateTipShown,
  shouldRunGateTipIdleTimer,
  type SessionStorageLike,
} from '../../../src/hud/gate/gate-tip-policy';

function memoryStorage(): SessionStorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe('gate tip session cap', () => {
  it('reads and increments the show count with try/catch storage', () => {
    const storage = memoryStorage();
    expect(readGateTipShowCount(storage)).toBe(0);
    expect(recordGateTipShown(storage)).toBe(1);
    expect(storage.getItem(GATE_TIP_SESSION_KEY)).toBe('1');
    expect(readGateTipShowCount(storage)).toBe(1);
  });

  it('treats throwing storage as exhausted', () => {
    const storage: SessionStorageLike = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    };
    expect(readGateTipShowCount(storage)).toBe(GATE_TIP_MAX_SHOWS);
    expect(recordGateTipShown(storage)).toBe(GATE_TIP_MAX_SHOWS);
  });

  it('caps scheduling at three shows per session', () => {
    expect(GATE_TIP_IDLE_MS).toBe(4000);
    expect(canShowGateTipAgain(2)).toBe(true);
    expect(canShowGateTipAgain(3)).toBe(false);
  });
});

describe('gate tip idle timer', () => {
  it('runs only on the opening gate when idle', () => {
    expect(
      shouldRunGateTipIdleTimer(true, true, false, false, 0, false),
    ).toBe(true);
    expect(
      shouldRunGateTipIdleTimer(false, true, false, false, 0, false),
    ).toBe(false);
    expect(
      shouldRunGateTipIdleTimer(true, false, false, false, 0, false),
    ).toBe(false);
  });

  it('pauses while holding or drawing', () => {
    expect(gateTipGestureActive(true, false)).toBe(true);
    expect(gateTipGestureActive(false, true)).toBe(true);
    expect(
      shouldRunGateTipIdleTimer(true, true, true, false, 0, false),
    ).toBe(false);
  });

  it('does not reschedule while the tip is visible', () => {
    expect(
      shouldRunGateTipIdleTimer(true, true, false, false, 1, true),
    ).toBe(false);
  });

  it('fires after four seconds of idle (fake timers)', () => {
    vi.useFakeTimers();
    let visible = false;
    const onFire = () => {
      visible = true;
    };
    const id = setTimeout(onFire, GATE_TIP_IDLE_MS);
    expect(visible).toBe(false);
    vi.advanceTimersByTime(3999);
    expect(visible).toBe(false);
    vi.advanceTimersByTime(1);
    expect(visible).toBe(true);
    clearTimeout(id);
    vi.useRealTimers();
  });
});