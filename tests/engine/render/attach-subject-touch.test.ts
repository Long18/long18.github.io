import { afterEach, describe, expect, it, vi } from 'vitest';

import { attachSubjectTouch } from '../../../src/engine/render/attach-subject-touch';
import type { SubjectTouch } from '../../../src/engine/render/subject-touch';

type Handler = (event: PointerEvent | KeyboardEvent) => void;

function fakeTarget() {
  const handlers = new Map<string, Handler>();
  const attrs = new Map<string, string>();
  let tabIndex = -1;
  const style = { outline: '', outlineOffset: '', touchAction: '' };
  return {
    handlers,
    el: {
      get tabIndex() {
        return tabIndex;
      },
      set tabIndex(n: number) {
        tabIndex = n;
      },
      style,
      getAttribute: (name: string) => attrs.get(name) ?? null,
      setAttribute: (name: string, value: string) => attrs.set(name, value),
      removeAttribute: (name: string) => attrs.delete(name),
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }),
      addEventListener: (type: string, fn: Handler) => handlers.set(type, fn),
      removeEventListener: (type: string) => handlers.delete(type),
    } as unknown as HTMLElement,
  };
}

afterEach(() => vi.unstubAllGlobals());

describe('attachSubjectTouch', () => {
  it('routes normalised pointer events and detaches every listener', () => {
    const win = new Map<string, Handler>();
    vi.stubGlobal('window', {
      addEventListener: (t: string, fn: Handler) => win.set(t, fn),
      removeEventListener: (t: string) => win.delete(t),
    });
    const touch = {
      pointerDown: vi.fn(),
      pointerMove: vi.fn(),
      pointerUp: vi.fn(),
      pokeMain: vi.fn(),
      turnBy: vi.fn(),
    } as unknown as SubjectTouch;
    const { el, handlers } = fakeTarget();
    const detach = attachSubjectTouch(el, touch);

    handlers.get('pointerdown')!({ clientX: 200, clientY: 0 } as PointerEvent);
    handlers.get('pointermove')!({ clientX: 100, clientY: 50 } as PointerEvent);
    win.get('pointerup')!({} as PointerEvent);

    expect(touch.pointerDown).toHaveBeenCalledWith(1, 1);
    expect(touch.pointerMove).toHaveBeenCalledWith(0, -0);
    expect(touch.pointerUp).toHaveBeenCalledOnce();
    detach();
    expect(handlers.size).toBe(0);
    expect(win.size).toBe(0);
  });

  it('makes the canvas focusable with an aria label and keyboard detach', () => {
    vi.stubGlobal('window', {
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    const touch = {
      pointerDown: vi.fn(),
      pointerMove: vi.fn(),
      pointerUp: vi.fn(),
      pokeMain: vi.fn(),
      turnBy: vi.fn(),
    } as unknown as SubjectTouch;
    const { el, handlers } = fakeTarget();
    const detach = attachSubjectTouch(el, touch, { locale: 'en' });

    expect(el.tabIndex).toBe(0);
    expect(el.getAttribute('aria-label')).toBe('Scene. Enter to poke, arrow keys to turn');

    const key = {
      key: ' ',
      preventDefault: vi.fn(),
      stopPropagation: vi.fn(),
    } as unknown as KeyboardEvent;
    handlers.get('keydown')!(key);
    expect(touch.pokeMain).toHaveBeenCalledOnce();

    detach();
    expect(handlers.size).toBe(0);
    expect(el.tabIndex).toBe(-1);
    expect(el.getAttribute('aria-label')).toBeNull();
  });

  it('sets touch-action none and restores on detach', () => {
    vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const touch = { pointerDown: vi.fn(), pointerMove: vi.fn(), pointerUp: vi.fn() } as unknown as SubjectTouch;
    const { el } = fakeTarget();
    const detach = attachSubjectTouch(el, touch);
    expect(el.style.touchAction).toBe('none');
    detach();
    expect(el.style.touchAction).toBe('');
  });

  it('routes pointercancel like pointerup', () => {
    const win = new Map<string, Handler>();
    vi.stubGlobal('window', {
      addEventListener: (t: string, fn: Handler) => win.set(t, fn),
      removeEventListener: (t: string) => win.delete(t),
    });
    const touch = { pointerDown: vi.fn(), pointerMove: vi.fn(), pointerUp: vi.fn() } as unknown as SubjectTouch;
    const { el, handlers } = fakeTarget();
    attachSubjectTouch(el, touch);
    handlers.get('pointercancel')!({} as PointerEvent);
    win.get('pointercancel')!({} as PointerEvent);
    expect(touch.pointerUp).toHaveBeenCalledTimes(2);
  });

  it('keeps focus attributes while an overlapping attach is still live (StrictMode)', () => {
    vi.stubGlobal('window', { addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const touch = { pointerDown: vi.fn(), pointerMove: vi.fn(), pointerUp: vi.fn() } as unknown as SubjectTouch;
    const { el } = fakeTarget();
    const first = attachSubjectTouch(el, touch, { locale: 'en' });
    const second = attachSubjectTouch(el, touch, { locale: 'en' });
    first();
    expect(el.tabIndex).toBe(0);
    expect(el.getAttribute('aria-label')).not.toBeNull();
    second();
    expect(el.tabIndex).toBe(-1);
    expect(el.getAttribute('aria-label')).toBeNull();
  });
});
