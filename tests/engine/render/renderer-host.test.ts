import { describe, expect, it, vi } from 'vitest';

import { createRendererHost } from '../../../src/engine/render/renderer-host';

type ListenerMap = Map<string, Set<EventListener>>;

function createCanvasStub(): HTMLCanvasElement {
  const listeners: ListenerMap = new Map();
  return {
    clientWidth: 320,
    clientHeight: 180,
    addEventListener(type: string, fn: EventListener) {
      const set = listeners.get(type) ?? new Set();
      set.add(fn);
      listeners.set(type, set);
    },
    removeEventListener(type: string, fn: EventListener) {
      listeners.get(type)?.delete(fn);
    },
    dispatch(type: string, event?: Event) {
      const evt = event ?? new Event(type, { cancelable: true });
      listeners.get(type)?.forEach((fn) => fn.call(this, evt));
      return evt;
    },
  } as HTMLCanvasElement & {
    dispatch: (type: string, event?: Event) => Event;
  };
}

function createRendererStub() {
  return {
    setPixelRatio: vi.fn(),
    setSize: vi.fn(),
    render: vi.fn(),
    dispose: vi.fn(),
    domElement: {} as HTMLCanvasElement,
  };
}

describe('createRendererHost', () => {
  it('registers and removes context listeners on dispose', () => {
    const canvas = createCanvasStub() as HTMLCanvasElement & {
      dispatch: (type: string, event?: Event) => Event;
    };
    const renderer = createRendererStub();
    const host = createRendererHost({
      canvas,
      tier: 'high',
      devicePixelRatio: 2,
      createRenderer: () => renderer as never,
    });

    expect(canvas.dispatch('webglcontextlost')).toBeTruthy();
    host.dispose();
    const after = canvas.dispatch('webglcontextlost');
    expect(after.defaultPrevented).toBe(false);
  });

  it('setTier and setRenderScale update pixel ratio', () => {
    const canvas = createCanvasStub();
    const renderer = createRendererStub();
    const host = createRendererHost({
      canvas,
      tier: 'high',
      devicePixelRatio: 3,
      createRenderer: () => renderer as never,
    });

    renderer.setPixelRatio.mockClear();
    host.setTier('low');
    expect(renderer.setPixelRatio).toHaveBeenCalledWith(1.5);

    renderer.setPixelRatio.mockClear();
    host.setRenderScale(0.8);
    expect(renderer.setPixelRatio).toHaveBeenCalledWith(expect.closeTo(1.2));
  });

  it('skips render while context is lost', () => {
    const canvas = createCanvasStub() as HTMLCanvasElement & {
      dispatch: (type: string, event?: Event) => Event;
    };
    const renderer = createRendererStub();
    const host = createRendererHost({
      canvas,
      tier: 'medium',
      devicePixelRatio: 2,
      createRenderer: () => renderer as never,
    });

    host.render({} as never, {} as never);
    expect(renderer.render).toHaveBeenCalledTimes(1);

    canvas.dispatch('webglcontextlost');
    host.render({} as never, {} as never);
    expect(renderer.render).toHaveBeenCalledTimes(1);
  });

  it('dispose releases the renderer', () => {
    const canvas = createCanvasStub();
    const renderer = createRendererStub();
    const host = createRendererHost({
      canvas,
      tier: 'high',
      devicePixelRatio: 1,
      createRenderer: () => renderer as never,
    });

    host.dispose();
    expect(renderer.dispose).toHaveBeenCalled();
  });
});