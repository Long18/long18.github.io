import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  scheduleXpToastHide,
  XP_TOAST_VISIBLE_MS,
  xpToastMotionClass,
} from '../../../src/hud/visitor/xp-toast-policy';

describe('xp toast policy', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('auto-hides after the configured duration', () => {
    vi.useFakeTimers();
    const onHide = vi.fn();
    const timers: ReturnType<typeof setTimeout>[] = [];
    scheduleXpToastHide(
      onHide,
      XP_TOAST_VISIBLE_MS,
      (id) => clearTimeout(id),
      (id) => timers.push(id),
    );
    expect(onHide).not.toHaveBeenCalled();
    vi.advanceTimersByTime(XP_TOAST_VISIBLE_MS - 1);
    expect(onHide).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onHide).toHaveBeenCalledTimes(1);
    timers.forEach((id) => clearTimeout(id));
  });

  it('skips slide motion when reduced motion is on', () => {
    expect(xpToastMotionClass(true)).toContain('motion-reduce');
    expect(xpToastMotionClass(false)).toContain('transition');
  });
});