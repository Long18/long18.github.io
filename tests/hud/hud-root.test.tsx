import { afterEach, describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../src/engine/core/engine/engine';
import { createLoadingState } from '../../src/engine/core/loading/loading-state';
import { holdGate } from '../../src/engine/core/gates';
import type { Segment } from '../../src/engine/core/timeline/timeline';
import { HudRoot } from '../../src/hud/hud-root';
import { replaceUrlForLocale } from '../../src/i18n/locale-storage';
import { createEngineStore } from '../../src/store/engine-store';

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
}

function noopSegment(
  partial: Pick<Segment, 'id' | 'kind' | 'length'> &
    Partial<Pick<Segment, 'gate' | 'tone'>>,
): Segment {
  const noop = () => {};
  return {
    enter: noop,
    scrub: noop,
    update: noop,
    teardown: noop,
    tone: 'light',
    ...partial,
  };
}

function scrollToGate(engine: ReturnType<typeof createEngine>, bounds: number) {
  for (let i = 0; i < 400; i += 1) {
    engine.dispatch({ type: 'scrollBy', delta: bounds * 0.03 });
    engine.step(1 / 60);
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('HudRoot', () => {
  it('reflects snapshot phase, gate visibility, and tone', () => {
    const running = noopSegment({
      id: 'player',
      kind: 'stage',
      length: 100,
      tone: 'light',
    });
    const engine = createEngine({
      segments: [running],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const store = createEngineStore(engine);

    let html = renderToString(<HudRoot store={store} />);
    expect(html).toContain('data-state="running"');
    expect(html).toContain('data-gate="hidden"');
    expect(html).toContain('data-tone="light"');

    const opening = noopSegment({
      id: 'press-start',
      kind: 'gate',
      length: 100,
      gate: holdGate(1),
      tone: 'dark',
    });
    const gateEngine = createEngine({
      segments: [opening],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
  scrollToGate(gateEngine, 100);

    html = renderToString(<HudRoot store={createEngineStore(gateEngine)} />);
    expect(html).toContain('data-state="gate"');
    expect(html).toContain('data-gate="shown"');
    expect(html).toContain('data-tone="dark"');
  });

  it('shows loading before assets finish', () => {
    const loading = createLoadingState();
    loading.register('scene');
    const engine = createEngine({
      segments: [noopSegment({ id: 'player', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading,
    });
    const store = createEngineStore(engine);
    const html = renderToString(<HudRoot store={store} />);
    expect(html).toContain('data-state="loading"');
  });

  it('language switch uses replaceState without resetting engine snapshot', () => {
    const storage = new Map<string, string>();
    const localStorageStub: Storage = {
      get length() {
        return storage.size;
      },
      clear() {
        storage.clear();
      },
      getItem(key: string) {
        return storage.get(key) ?? null;
      },
      key() {
        return null;
      },
      removeItem(key: string) {
        storage.delete(key);
      },
      setItem(key: string, value: string) {
        storage.set(key, value);
      },
    };
    vi.stubGlobal('localStorage', localStorageStub);
    const replaceState = vi.fn();
    vi.stubGlobal('history', { replaceState });
    vi.stubGlobal('location', { pathname: '/', search: '' });
    vi.stubGlobal('document', { documentElement: { lang: 'en' } });

    const engine = createEngine({
      segments: [noopSegment({ id: 'player', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    engine.dispatch({ type: 'scrollBy', delta: 0.25 });
    engine.step(1 / 60);
    const before = engine.getSnapshot();

    replaceUrlForLocale('vi', '/', '');
    expect(replaceState).toHaveBeenCalledWith(null, '', '/vi/');
    expect(engine.getSnapshot()).toEqual(before);
  });
});