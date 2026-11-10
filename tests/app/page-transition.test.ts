import { describe, expect, it, vi } from 'vitest';

import { pagePath, runTransition } from '../../src/app/page-transition';

describe('pagePath', () => {
  it('prefixes the Vietnamese locale only', () => {
    expect(pagePath('en', '/projects/')).toBe('/projects/');
    expect(pagePath('vi', '/projects/')).toBe('/vi/projects/');
  });
});

describe('runTransition', () => {
  it('runs the update at once when motion is reduced or unsupported', () => {
    const update = vi.fn();
    runTransition(update, { startViewTransition: vi.fn() }, true);
    runTransition(update, {}, false);
    expect(update).toHaveBeenCalledTimes(2);
  });

  it('names the cover for the flight and clears the name afterwards', async () => {
    const names = new Map<string, string>();
    const cover = {
      style: { setProperty: (k: string, v: string) => names.set(k, v), removeProperty: (k: string) => names.delete(k) },
    } as unknown as HTMLElement;
    let done!: () => void;
    const finished = new Promise<void>((resolve) => (done = resolve));
    const doc = {
      startViewTransition: vi.fn((update: () => void) => {
        update();
        return { finished };
      }),
    };
    const update = vi.fn();
    runTransition(update, doc, false, cover);
    expect(names.get('view-transition-name')).toBe('project-cover');
    expect(update).toHaveBeenCalledTimes(1);
    done();
    await finished;
    await Promise.resolve();
    expect(names.has('view-transition-name')).toBe(false);
  });

  it('takes the name off the cover once the page has updated, before the transition ends', async () => {
    const names = new Map<string, string>();
    const cover = {
      style: { setProperty: (k: string, v: string) => names.set(k, v), removeProperty: (k: string) => names.delete(k) },
    } as unknown as HTMLElement;
    let finish!: () => void;
    const finished = new Promise<void>((resolve) => (finish = resolve));
    let callback!: () => void | Promise<void>;
    const doc = {
      startViewTransition: vi.fn((update: () => void | Promise<void>) => {
        callback = update;
        return { finished };
      }),
    };
    runTransition(() => undefined, doc, false, cover);
    expect(names.get('view-transition-name')).toBe('project-cover');
    await callback();
    expect(names.has('view-transition-name')).toBe(false);
    finish();
  });
});
