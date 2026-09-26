import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../../src/engine/core/engine/engine';
import { holdGate } from '../../../src/engine/core/gates';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../src/engine/core/timeline/timeline';
import { HudGate } from '../../../src/hud/gate/hud-gate';
import { createEngineStore, type EngineStore } from '../../../src/store/engine-store';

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
    tone: 'dark',
    ...partial,
  };
}

function scrollToGate(engine: ReturnType<typeof createEngine>, bounds: number) {
  for (let i = 0; i < 400; i += 1) {
    engine.dispatch({ type: 'scrollBy', delta: bounds * 0.03 });
    engine.step(1 / 60);
  }
}

function gateStore(
  stageIndex: number,
): { store: EngineStore; engine: ReturnType<typeof createEngine> } {
  const segments: Segment[] = [];
  if (stageIndex > 0) {
    segments.push(
      noopSegment({ id: 'warmup', kind: 'stage', length: 50, tone: 'light' }),
    );
  }
  segments.push(
    noopSegment({
      id: stageIndex === 0 ? 'press-start' : 'stage-gate',
      kind: 'gate',
      length: 100,
      gate: holdGate(1),
      tone: 'dark',
    }),
  );

  const engine = createEngine({
    segments,
    narrow: false,
    reducedMotion: false,
    loading: readyLoading(),
  });
  if (stageIndex > 0) {
    for (let i = 0; i < 80; i += 1) {
      engine.dispatch({ type: 'scrollBy', delta: 2 });
      engine.step(1 / 60);
    }
  }
  scrollToGate(engine, 100);
  return { store: createEngineStore(engine), engine };
}

describe('HudGate', () => {
  it('renders nothing when the gate is hidden', () => {
    const engine = createEngine({
      segments: [noopSegment({ id: 'run', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const html = renderToString(
      <HudGate store={createEngineStore(engine)} locale="en" />,
    );
    expect(html).toBe('');
  });

  it('exposes start labels on the opening gate', () => {
    const { store } = gateStore(0);
    const html = renderToString(<HudGate store={store} locale="en" />);
    expect(html).toContain('aria-label="Hold to start"');
    expect(html).toContain('Hold');
    expect(html).toContain('to start');
    expect(html).toContain('data-holding="false"');
  });

  it('keeps the hold button usable by pointer beside the drawn gesture (D19)', () => {
    const { store } = gateStore(0);
    const html = renderToString(<HudGate store={store} locale="en" />);
    const button = /<button[^>]*aria-label="Hold to start"[^>]*>/.exec(html)?.[0] ?? '';
    expect(button).not.toContain('pointer-events-none');
  });

  it('exposes continue labels on a later gate', () => {
    const { store } = gateStore(1);
    const html = renderToString(<HudGate store={store} locale="vi" />);
    expect(html).toContain('aria-label="Giữ để sang màn tiếp theo"');
    expect(html).toContain('Giữ');
  });

  it('dispatches hold intents from the store', () => {
    const { store, engine } = gateStore(0);
    const dispatch = vi.spyOn(engine, 'dispatch');
    renderToString(<HudGate store={store} locale="en" />);
    store.dispatch({ type: 'holdStart' });
    store.dispatch({ type: 'holdEnd' });
    expect(dispatch).toHaveBeenCalledWith({ type: 'holdStart' });
    expect(dispatch).toHaveBeenCalledWith({ type: 'holdEnd' });
  });
});