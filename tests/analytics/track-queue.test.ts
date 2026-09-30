import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { registerConsentGate } from '../../src/analytics/track-consent-gate';
import {
  getQueueDepthForTests,
  queueTrackEvent,
  resetTrackQueueForTests,
  startTrackQueue,
} from '../../src/analytics/track-queue';

function storage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => map.delete(k),
    setItem: (k, v) => map.set(k, v),
  };
}

describe('track queue', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetTrackQueueForTests();
    registerConsentGate({
      experienceAllowed: () => true,
      marketingAllowed: () => false,
      onConsentChange: () => () => {},
    });
    vi.stubGlobal('window', { addEventListener: vi.fn() });
  });

  afterEach(() => {
    resetTrackQueueForTests();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('does not queue without experience consent', () => {
    registerConsentGate({
      experienceAllowed: () => false,
      marketingAllowed: () => false,
      onConsentChange: () => () => {},
    });
    const fetchMock = vi.fn();
    startTrackQueue(makeDeps(fetchMock));
    queueTrackEvent({ event_name: 'page_view' });
    expect(getQueueDepthForTests()).toBe(0);
  });

  it('does not queue when VITE_SUPABASE_URL is missing', () => {
    const prev = import.meta.env.VITE_SUPABASE_URL;
    import.meta.env.VITE_SUPABASE_URL = '';
    const fetchMock = vi.fn();
    startTrackQueue(makeDeps(fetchMock));
    queueTrackEvent({ event_name: 'page_view' });
    expect(getQueueDepthForTests()).toBe(0);
    import.meta.env.VITE_SUPABASE_URL = prev;
  });

  it('batches up to twenty events after 1.5s', async () => {
    const prev = import.meta.env.VITE_SUPABASE_URL;
    import.meta.env.VITE_SUPABASE_URL = 'https://example.supabase.co';
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    startTrackQueue(makeDeps(fetchMock));

    for (let i = 0; i < 17; i++) {
      queueTrackEvent({ event_name: 'cta_click', properties: { target_key: `t-${i}` } });
    }
    await vi.advanceTimersByTimeAsync(1500);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.events).toHaveLength(19);
    expect(getQueueDepthForTests()).toBe(0);
    import.meta.env.VITE_SUPABASE_URL = prev;
  });

  it('uses sendBeacon when the page hides', () => {
    const prev = import.meta.env.VITE_SUPABASE_URL;
    import.meta.env.VITE_SUPABASE_URL = 'https://example.supabase.co';
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    const beacon = vi.fn().mockReturnValue(true);
    const visibility: { state: DocumentVisibilityState; handler?: () => void } = {
      state: 'visible',
    };
    const doc = {
      referrer: '',
      get visibilityState() {
        return visibility.state;
      },
      addEventListener: (type: string, fn: () => void) => {
        if (type === 'visibilitychange') visibility.handler = fn;
      },
    } as Document;

    startTrackQueue(makeDeps(fetchMock, beacon, doc));
    queueTrackEvent({ event_name: 'nav_click' });
    visibility.state = 'hidden';
    visibility.handler?.();
    expect(beacon).toHaveBeenCalled();
    import.meta.env.VITE_SUPABASE_URL = prev;
  });
});

function makeDeps(
  fetchMock: ReturnType<typeof vi.fn>,
  sendBeacon = vi.fn().mockReturnValue(true),
  document: Document = {
    referrer: '',
    visibilityState: 'visible',
    addEventListener: vi.fn(),
  } as unknown as Document,
) {
  return {
    fetchFn: fetchMock as typeof fetch,
    sendBeacon,
    localStorage: storage(),
    sessionStorage: storage(),
    location: { href: 'https://site.test/' } as Location,
    navigator: { language: 'en', userAgent: 'vitest' } as Navigator,
    document: document as Document,
  };
}