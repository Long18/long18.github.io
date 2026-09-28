import { describe, expect, it, vi } from 'vitest';

import {
  STACK_HOVER_EVENT,
  emitStackHover,
  onStackHover,
} from '../../../../src/engine/stages/stack/stack-hover-events';

describe('stack hover events', () => {
  it('emits portfolio:stack-hover with a skill id', () => {
    const listeners = new Map<string, Set<EventListener>>();
    vi.stubGlobal('window', {
      dispatchEvent(event: Event) {
        listeners.get(event.type)?.forEach((fn) => fn(event));
        return true;
      },
      addEventListener(type: string, fn: EventListener) {
        const set = listeners.get(type) ?? new Set();
        set.add(fn);
        listeners.set(type, set);
      },
      removeEventListener(type: string, fn: EventListener) {
        listeners.get(type)?.delete(fn);
      },
    });
    const handler = vi.fn();
    const stop = onStackHover(handler);
    emitStackHover('unity');
    expect(handler).toHaveBeenCalledWith('unity');
    emitStackHover(null);
    expect(handler).toHaveBeenCalledWith(null);
    stop();
  });

  it('uses the portfolio:stack-hover event name', () => {
    expect(STACK_HOVER_EVENT).toBe('portfolio:stack-hover');
  });
});