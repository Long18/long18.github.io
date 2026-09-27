import { describe, expect, it, vi } from 'vitest';

import { createUploadQueue } from '../../../src/engine/assets/upload-queue';

describe('upload queue', () => {
  it('runs work on idle and flush drains synchronously', () => {
    const run: Array<() => void> = [];
    const scheduler = {
      requestIdleCallback: (cb: () => void) => {
        run.push(cb);
        return run.length;
      },
      cancelIdleCallback: vi.fn(),
    };
    const queue = createUploadQueue(scheduler);
    const a = vi.fn();
    const b = vi.fn();
    queue.enqueue(a);
    queue.enqueue(b);
    expect(queue.pending()).toBe(2);
    run[0]!();
    expect(a).toHaveBeenCalledOnce();
    expect(queue.pending()).toBe(1);
    queue.flush();
    expect(b).toHaveBeenCalledOnce();
    expect(queue.pending()).toBe(0);
  });

  it('cancel drops pending work and idle callback without running jobs', () => {
    const scheduler = {
      requestIdleCallback: vi.fn(),
      cancelIdleCallback: vi.fn(),
    };
    const queue = createUploadQueue(scheduler);
    const job = vi.fn();
    queue.enqueue(job);
    expect(scheduler.requestIdleCallback).toHaveBeenCalledOnce();
    queue.cancel();
    expect(scheduler.cancelIdleCallback).toHaveBeenCalledOnce();
    expect(queue.pending()).toBe(0);
    queue.flush();
    expect(job).not.toHaveBeenCalled();
  });
});