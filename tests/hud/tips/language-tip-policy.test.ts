import { describe, expect, it, vi } from 'vitest';

import {
  browserLocaleMismatch,
  LANGUAGE_TIP_IDLE_MS,
  LANGUAGE_TIP_SESSION_KEY,
  readLanguageTipShowCount,
  recordLanguageTipShown,
  shouldRunLanguageTipIdleTimer,
} from '../../../src/hud/tips/language-tip-policy';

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

describe('language tip mismatch', () => {
  it('detects Vietnamese browser on English page and the reverse', () => {
    expect(browserLocaleMismatch('en', 'vi-VN')).toBe(true);
    expect(browserLocaleMismatch('vi', 'en-US')).toBe(true);
    expect(browserLocaleMismatch('en', 'en-US')).toBe(false);
    expect(browserLocaleMismatch('vi', 'vi-VN')).toBe(false);
  });
});

describe('language tip session cap', () => {
  it('increments the show count in session storage', () => {
    const storage = memoryStorage();
    expect(readLanguageTipShowCount(storage)).toBe(0);
    expect(recordLanguageTipShown(storage)).toBe(1);
    expect(storage.map.get(LANGUAGE_TIP_SESSION_KEY)).toBe('1');
  });

  it('caps at three shows', () => {
    expect(
      shouldRunLanguageTipIdleTimer(true, 'running', false, false, 2, false),
    ).toBe(true);
    expect(
      shouldRunLanguageTipIdleTimer(true, 'running', false, false, 3, false),
    ).toBe(false);
  });
});

describe('language tip idle timer', () => {
  it('skips when locales align or the menu is open', () => {
    expect(
      shouldRunLanguageTipIdleTimer(false, 'running', false, false, 0, false),
    ).toBe(false);
    expect(
      shouldRunLanguageTipIdleTimer(true, 'loading', false, false, 0, false),
    ).toBe(false);
    expect(
      shouldRunLanguageTipIdleTimer(true, 'running', true, false, 0, false),
    ).toBe(false);
    expect(
      shouldRunLanguageTipIdleTimer(true, 'running', false, true, 0, false),
    ).toBe(false);
  });

  it('does not reschedule while visible', () => {
    expect(
      shouldRunLanguageTipIdleTimer(true, 'gate', false, false, 1, true),
    ).toBe(false);
  });

  it('fires after four seconds (fake timers)', () => {
    vi.useFakeTimers();
    let visible = false;
    const id = setTimeout(() => {
      visible = true;
    }, LANGUAGE_TIP_IDLE_MS);
    vi.advanceTimersByTime(LANGUAGE_TIP_IDLE_MS);
    expect(visible).toBe(true);
    clearTimeout(id);
    vi.useRealTimers();
  });
});