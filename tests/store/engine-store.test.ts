import { describe, expect, it, vi } from 'vitest';

import { createEngine } from '../../src/engine/core/engine/engine';
import type { EngineIntent } from '../../src/engine/core/engine/snapshot';
import { createLoadingState } from '../../src/engine/core/loading/loading-state';
import type { Segment } from '../../src/engine/core/timeline/timeline';
import { createEngineStore } from '../../src/store/engine-store';

function readyLoading() {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
}

function spySegment(id: string, length: number) {
  const segment: Segment = {
    id,
    length,
    kind: 'stage',
    enter: vi.fn(),
    scrub: vi.fn(),
    update: vi.fn(),
    teardown: vi.fn(),
  };
  return segment;
}

const ALL_INTENTS: EngineIntent[] = [
  { type: 'scrollBy', delta: 1 },
  { type: 'holdStart' },
  { type: 'holdEnd' },
  { type: 'next' },
  { type: 'jumpTo', stageId: 'b' },
  { type: 'setSound', on: true },
  { type: 'pause' },
  { type: 'resume' },
];

describe('createEngineStore', () => {
  it('updates snapshot after engine step', () => {
    const engine = createEngine({
      segments: [spySegment('only', 100)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const store = createEngineStore(engine);
    const before = store.getState().snapshot.totalProgress;

    engine.scrollBy(10);
    engine.step(1 / 60);

    expect(store.getState().snapshot.totalProgress).toBeGreaterThan(before);
    store.destroy();
  });

  it('dispatch forwards every intent type to the engine', () => {
    const engine = createEngine({
      segments: [spySegment('a', 50), spySegment('b', 50)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const dispatchSpy = vi.spyOn(engine, 'dispatch');
    const store = createEngineStore(engine);

    for (const intent of ALL_INTENTS) {
      store.dispatch(intent);
    }

    expect(dispatchSpy).toHaveBeenCalledTimes(ALL_INTENTS.length);
    for (const intent of ALL_INTENTS) {
      expect(dispatchSpy).toHaveBeenCalledWith(intent);
    }
    store.destroy();
  });

  it('scrollBy via dispatch moves the snapshot after step', () => {
    const engine = createEngine({
      segments: [spySegment('only', 100)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const store = createEngineStore(engine);
    const before = store.getState().snapshot.totalProgress;

    store.dispatch({ type: 'scrollBy', delta: 10 });
    engine.step(1 / 60);

    expect(store.getState().snapshot.totalProgress).toBeGreaterThan(before);
    store.destroy();
  });

  it('jumpTo via dispatch starts a jump', () => {
    const engine = createEngine({
      segments: [spySegment('a', 50), spySegment('b', 50)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const store = createEngineStore(engine);

    store.dispatch({ type: 'jumpTo', stageId: 'b' });

    expect(store.getState().snapshot.phase).toBe('jumping');
    expect(store.getState().snapshot.handover).not.toBeNull();
    store.destroy();
  });

  it('setSound via dispatch sets soundOn true and false', () => {
    const engine = createEngine({
      segments: [spySegment('only', 100)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const store = createEngineStore(engine);

    store.dispatch({ type: 'setSound', on: true });
    expect(store.getState().snapshot.soundOn).toBe(true);

    store.dispatch({ type: 'setSound', on: false });
    expect(store.getState().snapshot.soundOn).toBe(false);
    store.destroy();
  });

  it('destroy stops snapshot updates', () => {
    const engine = createEngine({
      segments: [spySegment('only', 100)],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
    });
    const store = createEngineStore(engine);

    engine.scrollBy(10);
    engine.step(1 / 60);
    store.destroy();

    const frozen = store.getState().snapshot;
    engine.scrollBy(50);
    engine.step(1 / 60);

    expect(store.getState().snapshot).toBe(frozen);
  });
});