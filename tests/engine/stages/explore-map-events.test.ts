import { afterEach, describe, expect, it, vi } from 'vitest';

import { emitExploreOpen, onExploreOpen } from '../../../src/engine/stages/explore/explore-map-events';

afterEach(() => vi.unstubAllGlobals());

describe('explore open event', () => {
  it('hands the thumbnail to the listener so it can fly to the hero', () => {
    const listeners = new Map<string, (event: Event) => void>();
    vi.stubGlobal('window', {
      addEventListener: (type: string, fn: (event: Event) => void) => listeners.set(type, fn),
      removeEventListener: (type: string) => listeners.delete(type),
      dispatchEvent: (event: Event) => listeners.get(event.type)?.(event),
    });
    vi.stubGlobal('CustomEvent', class extends Event {
      detail: unknown;
      constructor(type: string, init: { detail: unknown }) {
        super(type);
        this.detail = init.detail;
      }
    });
    const cover = { tag: 'img' } as unknown as HTMLElement;
    const seen: unknown[] = [];
    const off = onExploreOpen((detail) => seen.push(detail));
    emitExploreOpen({ id: 'p1', cover });
    expect(seen).toEqual([{ id: 'p1', cover }]);
    off();
    emitExploreOpen({ id: 'p2' });
    expect(seen).toHaveLength(1);
  });
});
