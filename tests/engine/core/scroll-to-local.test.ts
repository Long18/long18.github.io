import { describe, expect, it, vi } from 'vitest';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import type { Segment } from '../../../src/engine/core/timeline/timeline';

const readyLoading = () => {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
};

const mk = (id: string, length: number): Segment => ({
  id,
  length,
  kind: 'stage',
  enter: vi.fn(),
  scrub: vi.fn(),
  update: vi.fn(),
  teardown: vi.fn(),
});

const step = (e: ReturnType<typeof createEngine>, n = 1) => {
  for (let i = 0; i < n; i += 1) e.step(1 / 60);
};

describe('scrollToLocal intent', () => {
  const settle = (e: ReturnType<typeof createEngine>) => {
    for (let i = 0; i < 180; i += 1) step(e);
  };

  it('moves local progress on the active stage', () => {
    const e = createEngine({
      segments: [mk('timeline', 100)],
      narrow: false,
      reducedMotion: true,
      loading: readyLoading(),
    });
    e.dispatch({ type: 'scrollToLocal', stageId: 'timeline', t: 0.5 });
    settle(e);
    expect(e.getSnapshot().stageId).toBe('timeline');
    expect(e.getSnapshot().localProgress).toBeCloseTo(0.5, 2);
  });

  it('ignores non-active stages', () => {
    const e = createEngine({
      segments: [mk('a', 100), mk('timeline', 100)],
      narrow: false,
      reducedMotion: true,
      loading: readyLoading(),
    });
    e.scrollBy(120);
    settle(e);
    expect(e.getSnapshot().stageId).toBe('timeline');
    const before = e.getSnapshot().localProgress;
    e.dispatch({ type: 'scrollToLocal', stageId: 'a', t: 0.9 });
    settle(e);
    expect(e.getSnapshot().localProgress).toBeCloseTo(before, 3);
  });

  it('clamps local t to 0..1', () => {
    const e = createEngine({
      segments: [mk('timeline', 100)],
      narrow: false,
      reducedMotion: true,
      loading: readyLoading(),
    });
    e.dispatch({ type: 'scrollToLocal', stageId: 'timeline', t: 1.8 });
    settle(e);
    expect(e.getSnapshot().localProgress).toBeCloseTo(1, 2);
    e.dispatch({ type: 'scrollToLocal', stageId: 'timeline', t: -0.5 });
    settle(e);
    expect(e.getSnapshot().localProgress).toBeCloseTo(0, 2);
  });
});