import { afterEach, describe, expect, it, vi } from 'vitest';

import { attachSubjectKeyboard } from '../../../src/engine/render/subject-keyboard';
import type { SubjectTouch } from '../../../src/engine/render/subject-touch';

type KeyHandler = (event: KeyboardEvent) => void;

function fakeTarget() {
  const handlers = new Map<string, KeyHandler>();
  return {
    handlers,
    el: {
      addEventListener: (type: string, fn: KeyHandler) => handlers.set(type, fn),
      removeEventListener: (type: string) => handlers.delete(type),
    } as unknown as HTMLElement,
  };
}

type FakeKey = KeyboardEvent & { propagationStopped: boolean };

function keyEvent(init: { key: string }): FakeKey {
  let stopped = false;
  return {
    ...init,
    preventDefault: vi.fn(),
    stopPropagation() {
      stopped = true;
    },
    get propagationStopped() {
      return stopped;
    },
  } as unknown as FakeKey;
}

afterEach(() => vi.unstubAllGlobals());

describe('attachSubjectKeyboard', () => {
  it('pokes on Enter and detaches listeners', () => {
    const touch = {
      pokeMain: vi.fn(),
      turnBy: vi.fn(),
    } as unknown as SubjectTouch;
    const { el, handlers } = fakeTarget();
    const detach = attachSubjectKeyboard(el, touch);

    const ev = keyEvent({ key: 'Enter' });
    handlers.get('keydown')!(ev);
    expect(touch.pokeMain).toHaveBeenCalledOnce();
    expect(ev.preventDefault).toHaveBeenCalled();
    expect(ev.propagationStopped).toBe(true);

    detach();
    expect(handlers.size).toBe(0);
  });

  it('turns on arrow keys', () => {
    const touch = {
      pokeMain: vi.fn(),
      turnBy: vi.fn(),
    } as unknown as SubjectTouch;
    const { el, handlers } = fakeTarget();
    attachSubjectKeyboard(el, touch);

    handlers.get('keydown')!(keyEvent({ key: 'ArrowLeft' }));
    expect(touch.turnBy).toHaveBeenCalledWith(-1);

    handlers.get('keydown')!(keyEvent({ key: 'ArrowRight' }));
    expect(touch.turnBy).toHaveBeenCalledWith(1);
  });

  it('stops Space from bubbling to window', () => {
    const win = new Map<string, KeyHandler>();
    vi.stubGlobal('window', {
      addEventListener: (t: string, fn: KeyHandler) => win.set(t, fn),
      removeEventListener: () => undefined,
    });
    const windowSpy = vi.fn();
    win.set('keydown', windowSpy);

    const touch = { pokeMain: vi.fn(), turnBy: vi.fn() } as unknown as SubjectTouch;
    const { el, handlers } = fakeTarget();
    attachSubjectKeyboard(el, touch);

    const ev = keyEvent({ key: ' ' });
    handlers.get('keydown')!(ev);
    expect(touch.pokeMain).toHaveBeenCalledOnce();
    expect(ev.propagationStopped).toBe(true);
    expect(windowSpy).not.toHaveBeenCalled();
  });
});