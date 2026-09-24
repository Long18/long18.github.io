import { describe, expect, it, vi } from 'vitest';

import {
  attachAudio,
  MUFFLE_EVENT,
  UI_CLICK_EVENT,
} from '../../../../src/engine/audio/attach-audio';
import { createEngine } from '../../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../../src/engine/core/timeline/timeline';

const segment: Segment = {
  id: 'press-start',
  length: 1,
  kind: 'gate',
  enter: () => {},
  scrub: () => {},
  update: () => {},
  teardown: () => {},
};

type Listener = (event: Event) => void;

describe('attachAudio', () => {
  it('detaches all listeners', () => {
    const listeners = new Map<string, Set<Listener>>();
    const win = {
      addEventListener: (type: string, cb: Listener) => {
        if (!listeners.has(type)) listeners.set(type, new Set());
        listeners.get(type)!.add(cb);
      },
      removeEventListener: (type: string, cb: Listener) => {
        listeners.get(type)?.delete(cb);
      },
      dispatchEvent: () => true,
    } as unknown as Window & typeof globalThis;

    vi.stubGlobal('window', win);

    const loading = createLoadingState();
    loading.register('boot');
    loading.done('boot');
    const engine = createEngine({
      segments: [segment],
      narrow: false,
      reducedMotion: false,
      loading,
    });
    const storage = {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      clear: () => {},
      key: () => null,
      length: 0,
    } satisfies Storage;

    const audio = attachAudio({
      engine,
      storage,
      unlockTarget: win,
      doc: {
        hidden: false,
        addEventListener: () => {},
        removeEventListener: () => {},
      },
      createContext: () => ({}) as AudioContext,
    });
    expect(listeners.get(MUFFLE_EVENT)?.size).toBe(1);
    expect(listeners.get(UI_CLICK_EVENT)?.size).toBe(1);
    audio.detach();
    expect(listeners.get(MUFFLE_EVENT)?.size ?? 0).toBe(0);
    expect(listeners.get(UI_CLICK_EVENT)?.size ?? 0).toBe(0);
    vi.unstubAllGlobals();
  });
});