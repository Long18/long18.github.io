import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createDisposalTracker } from '../../../src/engine/stages/disposal-tracker';

describe('createDisposalTracker', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('disposes each tracked object once', () => {
    const tracker = createDisposalTracker();
    const a = { dispose: vi.fn() };
    const b = { dispose: vi.fn() };
    tracker.track(a);
    tracker.track(b);

    tracker.release();

    expect(a.dispose).toHaveBeenCalledTimes(1);
    expect(b.dispose).toHaveBeenCalledTimes(1);
  });

  it('removes listeners on release', () => {
    const tracker = createDisposalTracker();
    const target = new EventTarget();
    const fn = vi.fn();
    const removeSpy = vi.spyOn(target, 'removeEventListener');

    tracker.listen(target, 'click', fn);
    tracker.release();

    expect(removeSpy).toHaveBeenCalledWith('click', fn);
    target.dispatchEvent(new Event('click'));
    expect(fn).not.toHaveBeenCalled();
  });

  it('clears timers on release', () => {
    const tracker = createDisposalTracker();
    const fn = vi.fn();
    tracker.timeout(fn, 1000);
    tracker.interval(fn, 500);

    tracker.release();
    vi.advanceTimersByTime(2000);

    expect(fn).not.toHaveBeenCalled();
  });

  it('aborts the signal on release', () => {
    const tracker = createDisposalTracker();
    expect(tracker.signal.aborted).toBe(false);
    tracker.release();
    expect(tracker.signal.aborted).toBe(true);
  });

  it('is safe to release twice', () => {
    const tracker = createDisposalTracker();
    const item = { dispose: vi.fn() };
    tracker.track(item);

    tracker.release();
    tracker.release();

    expect(item.dispose).toHaveBeenCalledTimes(1);
  });
});