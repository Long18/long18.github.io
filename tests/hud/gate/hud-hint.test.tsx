import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { createEngine } from '../../../src/engine/core/engine/engine';
import { holdGate } from '../../../src/engine/core/gates';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../src/engine/core/timeline/timeline';
import { HudHint } from '../../../src/hud/gate/hud-hint';
import { createEngineStore } from '../../../src/store/engine-store';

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

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
}

describe('HudHint', () => {
  it('hides while the gate is shown', () => {
    const opening = noopSegment({
      id: 'press-start',
      kind: 'gate',
      length: 100,
      gate: holdGate(1),
    });
    const engine = createEngine({
      segments: [opening],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    for (let i = 0; i < 400; i += 1) {
      engine.dispatch({ type: 'scrollBy', delta: 3 });
      engine.step(1 / 60);
    }
    const store = createEngineStore(engine);
    const html = renderToString(<HudHint store={store} locale="en" />);
    expect(html).toBe('');
  });

  it('shows scroll on a running stage', () => {
    const engine = createEngine({
      segments: [noopSegment({ id: 'play', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    for (let i = 0; i < 120; i += 1) {
      engine.step(1 / 60);
    }
    const html = renderToString(
      <HudHint store={createEngineStore(engine)} locale="en" />,
    );
    expect(html).toContain('Scroll');
    expect(html).toContain('hud-hint');
    expect(html).toContain('hud-hint__dot');
    expect(html).toContain('role="status"');
  });

  it('shows pick a project on the explore stage', () => {
    const engine = createEngine({
      segments: [
        noopSegment({ id: 'explore', kind: 'stage', length: 100, tone: 'light' }),
      ],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    for (let i = 0; i < 120; i += 1) {
      engine.step(1 / 60);
    }
    const html = renderToString(
      <HudHint store={createEngineStore(engine)} locale="en" />,
    );
    expect(html).toContain('Pick a project');
  });

  it('shows loading during the load phase', () => {
    const loading = createLoadingState();
    loading.register('scene');
    const engine = createEngine({
      segments: [noopSegment({ id: 'play', kind: 'stage', length: 100 })],
      narrow: false,
      reducedMotion: false,
      loading,
    });
    const html = renderToString(
      <HudHint store={createEngineStore(engine)} locale="vi" />,
    );
    expect(html).toContain('Đang tải');
  });

});