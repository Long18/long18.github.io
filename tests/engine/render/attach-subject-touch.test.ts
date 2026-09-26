import { afterEach, describe, expect, it, vi } from 'vitest';

import { attachSubjectTouch } from '../../../src/engine/render/attach-subject-touch';
import type { SubjectTouch } from '../../../src/engine/render/subject-touch';

type Handler = (event: PointerEvent) => void;

function fakeTarget() {
  const handlers = new Map<string, Handler>();
  return {
    handlers,
    el: {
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
    const touch = { pointerDown: vi.fn(), pointerMove: vi.fn(), pointerUp: vi.fn() } as unknown as SubjectTouch;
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
});
