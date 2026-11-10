import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { heroReady } from '../../src/app/hero-ready';

type Listener = () => void;

function image(complete: boolean) {
  const listeners = new Map<string, Listener>();
  return {
    complete,
    addEventListener: (type: string, fn: Listener) => listeners.set(type, fn),
    fire: (type: string) => listeners.get(type)?.(),
  };
}

function rootWith(media: unknown) {
  return { querySelector: () => media } as unknown as ParentNode;
}

describe('heroReady', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('window', globalThis);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('is ready at once without a picture or with a loaded one', async () => {
    await expect(heroReady(rootWith(null))).resolves.toBeUndefined();
    await expect(heroReady(rootWith(image(true)))).resolves.toBeUndefined();
  });

  it('waits for the load event of a picture still coming', async () => {
    const img = image(false);
    let done = false;
    void heroReady(rootWith(img)).then(() => (done = true));
    await vi.advanceTimersByTimeAsync(100);
    expect(done).toBe(false);
    img.fire('load');
    await vi.advanceTimersByTimeAsync(0);
    expect(done).toBe(true);
  });

  it('gives up after the wait limit so a slow picture never holds the page', async () => {
    let done = false;
    void heroReady(rootWith(image(false)), 1500).then(() => (done = true));
    await vi.advanceTimersByTimeAsync(1499);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(2);
    expect(done).toBe(true);
  });
});
