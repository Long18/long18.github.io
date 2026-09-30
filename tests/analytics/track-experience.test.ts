import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('../../src/analytics/track', () => ({ trackEvent: vi.fn() }));

import { trackEvent } from '../../src/analytics/track';
import { attachExperienceTracking } from '../../src/analytics/track-experience';
import { WEBGL_CONTEXT_EVENT } from '../../src/engine/render/context-recovery';
import type { EngineStore } from '../../src/store/engine-store';

function fakeDocument() {
  const listeners = new Map<string, () => void>();
  const documentElement = {
    dataset: {} as Record<string, string>,
    addEventListener: (type: string, fn: () => void) => listeners.set(type, fn),
    removeEventListener: (type: string) => listeners.delete(type),
  };
  return { listeners, documentElement };
}

const store = {
  getState: () => ({ snapshot: { stageId: 'press-start', stageIndex: 0, phase: 'gate', gate: null } }),
  subscribe: () => () => {},
} as unknown as EngineStore;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.mocked(trackEvent).mockClear();
});

describe('experience tracking', () => {
  it('reports a lost WebGL context once and detaches its listener', () => {
    const doc = fakeDocument();
    vi.stubGlobal('document', doc);
    const detach = attachExperienceTracking(store);
    doc.documentElement.dataset.webgl = 'lost';
    doc.listeners.get(WEBGL_CONTEXT_EVENT)?.();
    expect(trackEvent).toHaveBeenCalledWith({ event_name: 'webgl_context_lost' });
    detach();
    expect(doc.listeners.size).toBe(0);
  });
});
