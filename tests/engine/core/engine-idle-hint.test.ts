import { describe, expect, it, vi } from 'vitest';

import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { holdGate } from '../../../src/engine/core/gates';
import type { Segment } from '../../../src/engine/core/timeline/timeline';

const readyLoading = () => {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
};

const mk = (id: string, length: number, extra: Partial<Segment> = {}) => ({
  id,
  length,
  kind: 'stage' as const,
  enter: vi.fn(),
  scrub: vi.fn(),
  update: vi.fn(),
  teardown: vi.fn(),
  ...extra,
});

describe('engine idle hint', () => {
  it('hides the hint until firstSettleSec then shows scroll', () => {
    const e = createEngine({
      segments: [mk('only', 100)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    expect(e.getSnapshot().hint).toBeNull();
    for (let i = 0; i < 90; i += 1) e.step(1 / 60);
    expect(e.getSnapshot().hint).toBeNull();
    for (let i = 0; i < 10; i += 1) e.step(1 / 60);
    expect(e.getSnapshot().hint).toBe('scroll');
  });

  it('clears the hint while scrolling and restores after settleSec', () => {
    const e = createEngine({
      segments: [mk('only', 100)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    for (let i = 0; i < 100; i += 1) e.step(1 / 60);
    e.scrollBy(8);
    for (let i = 0; i < 240; i += 1) e.step(1 / 60);
    expect(e.getSnapshot().hint).toBeNull();
    for (let i = 0; i < 200; i += 1) e.step(1 / 60);
    expect(e.getSnapshot().hint).toBe('scroll');
  });

  it('shows no hint while the hold gate button is visible', () => {
    const gate = mk('gate-a', 100, { kind: 'gate', gate: holdGate(1) });
    const e = createEngine({
      segments: [gate, mk('b', 100)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    for (let i = 0; i < 200; i += 1) {
      e.scrollBy(5);
      e.step(1 / 60);
    }
    expect(e.getSnapshot().gate?.shown).toBe(true);
    for (let i = 0; i < 300; i += 1) e.step(1 / 60);
    expect(e.getSnapshot().hint).toBeNull();
  });
});