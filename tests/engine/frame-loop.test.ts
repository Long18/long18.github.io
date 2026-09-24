import { describe, expect, it, vi } from 'vitest';

import { startFrameLoop } from '../../src/engine/frame-loop';

type RafEntry = {
  cb: (time: number) => void;
  id: number;
};

function createFakeRaf() {
  const queue: RafEntry[] = [];
  let id = 0;
  const raf = vi.fn((cb: (time: number) => void) => {
    const next = ++id;
    queue.push({ cb, id: next });
    return next;
  });
  const caf = vi.fn(() => {});

  const flush = (time: number) => {
    const batch = queue.splice(0, queue.length);
    for (const entry of batch) entry.cb(time);
  };

  return { raf, caf, flush };
}

describe('startFrameLoop', () => {
  it('clamps dt to 0.1s', () => {
    const step = vi.fn();
    const fake = createFakeRaf();
    const doc = {
      visibilityState: 'visible',
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    const loop = startFrameLoop({
      step,
      raf: fake.raf,
      caf: fake.caf,
      doc,
    });

    fake.flush(0);
    fake.flush(250);
    expect(step).toHaveBeenCalledTimes(1);
    expect(step.mock.calls[0][0]).toBe(0.1);
    loop.stop();
  });

  it('does not step while hidden', () => {
    const step = vi.fn();
    const fake = createFakeRaf();
    let visible = false;
    const doc = {
      get visibilityState() {
        return visible ? 'visible' : 'hidden';
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    const loop = startFrameLoop({
      step,
      raf: fake.raf,
      caf: fake.caf,
      doc,
    });

    fake.flush(0);
    fake.flush(32);
    expect(step).not.toHaveBeenCalled();

    visible = true;
    const listener = doc.addEventListener.mock.calls.find(
      (call) => call[0] === 'visibilitychange',
    )?.[1] as (() => void) | undefined;
    listener?.();
    fake.flush(64);
    fake.flush(80);
    expect(step).toHaveBeenCalledTimes(1);
    expect(step.mock.calls[0][0]).toBeCloseTo(0.016, 3);
    loop.stop();
  });

  it('resumes without a dt spike after hidden', () => {
    const step = vi.fn();
    const fake = createFakeRaf();
    let visible = true;
    const doc = {
      get visibilityState() {
        return visible ? 'visible' : 'hidden';
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    const loop = startFrameLoop({
      step,
      raf: fake.raf,
      caf: fake.caf,
      doc,
    });

    fake.flush(0);
    fake.flush(16);
    visible = false;
    fake.flush(1000);
    expect(step).toHaveBeenCalledTimes(1);

    visible = true;
    const listener = doc.addEventListener.mock.calls.find(
      (call) => call[0] === 'visibilitychange',
    )?.[1] as (() => void) | undefined;
    listener?.();
    fake.flush(1016);
    fake.flush(1032);
    expect(step).toHaveBeenCalledTimes(2);
    expect(step.mock.calls[1][0]).toBeCloseTo(0.016, 3);
    loop.stop();
  });

  it('does not schedule rAF while hidden', () => {
    const step = vi.fn();
    const fake = createFakeRaf();
    let visible = true;
    const doc = {
      get visibilityState() {
        return visible ? 'visible' : 'hidden';
      },
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    };

    const loop = startFrameLoop({
      step,
      raf: fake.raf,
      caf: fake.caf,
      doc,
    });

    fake.flush(0);
    fake.flush(16);
    const rafCallsAfterVisible = fake.raf.mock.calls.length;

    visible = false;
    fake.flush(1000);
    expect(fake.raf.mock.calls.length).toBe(rafCallsAfterVisible);

    visible = true;
    const listener = doc.addEventListener.mock.calls.find(
      (call) => call[0] === 'visibilitychange',
    )?.[1] as (() => void) | undefined;
    listener?.();
    fake.flush(1032);
    expect(fake.raf.mock.calls.length).toBeGreaterThan(rafCallsAfterVisible);
    loop.stop();
  });
});