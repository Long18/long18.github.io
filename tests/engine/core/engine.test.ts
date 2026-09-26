import { describe, expect, it, vi } from 'vitest';
import { STAGES } from '../../../src/content/stages';
import { createEngine } from '../../../src/engine/core/engine/engine';
import { createLoadingState } from '../../../src/engine/core/loading/loading-state';
import { autoGate, holdGate } from '../../../src/engine/core/gates';
import type { Segment } from '../../../src/engine/core/timeline/timeline';
import { toSegment } from '../../../src/engine/stages/empty-stage';

type Engine = ReturnType<typeof createEngine>;
type Snap = ReturnType<Engine['getSnapshot']>;
const step = (e: Engine, n = 1) => {
  for (let i = 0; i < n; i += 1) e.step(1 / 60);
};
const readyLoading = () => {
  const loading = createLoadingState();
  loading.register('boot');
  loading.done('boot');
  return loading;
};
const mk = (id: string, length: number, extra: Partial<Segment> = {}) => {
  const enter = vi.fn();
  return {
    segment: { id, length, kind: 'stage' as const, enter, scrub: vi.fn(), update: vi.fn(), teardown: vi.fn(), ...extra },
    enter,
  };
};
const scrollToEnd = (e: Engine, len: number) => {
  for (let i = 0; i < 400; i += 1) {
    e.scrollBy(len * 0.03);
    step(e);
  }
};
const contentEngine = () =>
  createEngine({ segments: STAGES.map(toSegment), narrow: false, reducedMotion: true, loading: readyLoading() });
const until = (e: Engine, pred: (s: Snap) => boolean, max = 4000) => {
  for (let i = 0; i < max; i += 1) {
    e.scrollBy(8);
    step(e);
    if (pred(e.getSnapshot())) return;
  }
};
const holdFull = (e: Engine, sec: number) => {
  e.holdStart();
  step(e, Math.ceil(sec * 60) + 32);
  e.holdEnd();
  step(e, 30);
};
const reachShippedGate = (e: Engine) => {
  scrollToEnd(e, STAGES[0].lengthVh);
  holdFull(e, 1.5);
  until(e, (s) => s.stageId === 'shipped');
  for (let i = 0; i < 600; i += 1) {
    e.scrollBy(12);
    step(e);
  }
};

describe('createEngine', () => {
  it('keeps strokeAccepted true through the step after an accepted stroke', () => {
    const gate = mk('press-start', 100, { kind: 'gate', gate: holdGate(1.5), cover: 'paper' });
    const next = mk('player', 100);
    const e = createEngine({
      segments: [gate.segment, next.segment],
      narrow: false,
      reducedMotion: true,
      loading: readyLoading(),
    });
    scrollToEnd(e, 100);
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      e.dispatch({ type: 'strokeSample', x: Math.cos(a) * 0.35, y: Math.sin(a) * 0.35, t: i / 60 });
    }
    let sawChime = false;
    let clearedInSameTurn = false;
    e.subscribe((s) => {
      if (s.gate?.strokeAccepted) sawChime = true;
      else if (sawChime) clearedInSameTurn = true;
    });
    e.dispatch({ type: 'strokeEnd' });
    expect(e.getSnapshot().gate?.strokeAccepted).toBe(true);
    expect(sawChime).toBe(true);
    expect(clearedInSameTurn).toBe(false);
  });

  it('uses the initial quality tier in the first snapshot', () => {
    const e = createEngine({
      segments: [mk('only', 100).segment],
      narrow: false,
      reducedMotion: false,
      loading: readyLoading(),
      initialQualityTier: 'low',
    });
    expect(e.getSnapshot().tier).toBe('low');
  });

  it('clears holding when the gate advances without holdEnd', () => {
    const gate = mk('gate-a', 100, { kind: 'gate', gate: holdGate(0.05), cover: 'cut' });
    const next = mk('stage-b', 100);
    const e = createEngine({
      segments: [gate.segment, next.segment],
      narrow: false,
      reducedMotion: true,
      loading: readyLoading(),
    });
    scrollToEnd(e, 100);
    e.holdStart();
    expect(e.getSnapshot().gate?.holding).toBe(true);
    step(e, 4);
    expect(e.getSnapshot().gate?.holding ?? false).toBe(false);
  });

  it('advances the opening gate when a circle stroke is accepted', () => {
    const gate = mk('press-start', 100, { kind: 'gate', gate: holdGate(1.5), cover: 'paper' });
    const next = mk('player', 100);
    const e = createEngine({
      segments: [gate.segment, next.segment],
      narrow: false,
      reducedMotion: true,
      loading: readyLoading(),
    });
    scrollToEnd(e, 100);
    for (let i = 0; i < 72; i += 1) {
      const a = (i / 72) * Math.PI * 2;
      e.dispatch({ type: 'strokeSample', x: Math.cos(a) * 0.35, y: Math.sin(a) * 0.35, t: i / 60 });
    }
    e.dispatch({ type: 'strokeEnd' });
    step(e, 60);
    expect(next.enter).toHaveBeenCalled();
    expect(e.getSnapshot().stageId).toBe('player');
  });

  it('clamps scroll at a hold gate', () => {
    const gate = mk('gate-a', 100, { kind: 'gate', gate: holdGate(1) });
    const next = mk('stage-b', 100);
    const e = createEngine({ segments: [gate.segment, next.segment], narrow: false, reducedMotion: false, loading: readyLoading() });
    for (let i = 0; i < 500; i += 1) {
      e.scrollBy(5);
      step(e);
    }
    expect(next.enter).not.toHaveBeenCalled();
    expect(e.getSnapshot().localProgress).toBeGreaterThan(0.9);
    expect(e.getSnapshot().localProgress).toBeLessThanOrEqual(1);
  });

  it('shows the gate past 95% local progress', () => {
    const gate = mk('gate-a', 100, { kind: 'gate', gate: holdGate(1) });
    const e = createEngine({ segments: [gate.segment, mk('b', 100).segment], narrow: false, reducedMotion: false, loading: readyLoading() });
    scrollToEnd(e, 100);
    expect(e.getSnapshot().gate?.shown).toBe(true);
  });

  it('advances after a full hold and hand-over', () => {
    const gate = mk('gate-a', 100, { kind: 'gate', gate: holdGate(0.1), cover: 'cut' });
    const next = mk('stage-b', 100);
    const e = createEngine({ segments: [gate.segment, next.segment], narrow: false, reducedMotion: false, loading: readyLoading() });
    scrollToEnd(e, 100);
    holdFull(e, 0.1);
    expect(next.enter).toHaveBeenCalled();
    expect(e.getSnapshot().stageId).toBe('stage-b');
    expect(e.getSnapshot().handover).toBeNull();
  });

  it('uses cut covers when reduced motion is on', () => {
    const gate = mk('gate-a', 100, { kind: 'gate', gate: holdGate(0.05), cover: 'tunnel' });
    const e = createEngine({ segments: [gate.segment, mk('stage-b', 100).segment], narrow: false, reducedMotion: true, loading: readyLoading() });
    scrollToEnd(e, 100);
    holdFull(e, 0.05);
    expect(e.getSnapshot().stageId).toBe('stage-b');
  });

  it('replays earlier segments on jump and lands like scrolling', () => {
    const g = { kind: 'gate' as const, gate: autoGate(0.98), cover: 'cut' as const };
    const segments = [mk('a', 50, g).segment, mk('b', 50, g).segment, mk('c', 50).segment];
    const jumped = createEngine({ segments, narrow: false, reducedMotion: true, loading: readyLoading() });
    jumped.jumpTo('c');
    jumped.step(0.016);
    const scrolled = createEngine({ segments, narrow: false, reducedMotion: true, loading: readyLoading() });
    until(scrolled, (s) => s.stageId === 'c', 2000);
    expect(scrolled.getSnapshot().stageIndex).toBe(jumped.getSnapshot().stageIndex);
    expect(scrolled.getSnapshot().localProgress).toBeCloseTo(jumped.getSnapshot().localProgress, 2);
  });

  it('keeps snapshot identity when nothing changed', () => {
    const e = createEngine({ segments: [mk('only', 100).segment], narrow: false, reducedMotion: false, loading: readyLoading() });
    const first = e.getSnapshot();
    e.step(0);
    expect(e.getSnapshot()).toBe(first);
  });

  it('does not step while paused', () => {
    const e = createEngine({ segments: [mk('only', 100).segment], narrow: false, reducedMotion: false, loading: readyLoading() });
    e.scrollBy(10);
    step(e);
    const before = e.getSnapshot().totalProgress;
    e.pause();
    e.step(1);
    expect(e.getSnapshot().totalProgress).toBe(before);
  });

  it('stops at shipped until hold, shows gate, and advances to stack', () => {
    const e = contentEngine();
    reachShippedGate(e);
    const snap = e.getSnapshot();
    expect(snap.stageId).toBe('shipped');
    expect(snap.gate?.shown).toBe(true);
    expect(snap.phase).toBe('running');
    holdFull(e, 1.5);
    expect(e.getSnapshot().stageId).toBe('stack');
  });

  it('auto-advances player on its own', () => {
    const e = contentEngine();
    scrollToEnd(e, STAGES[0].lengthVh);
    holdFull(e, 1.5);
    until(e, (s) => s.stageId === 'player');
    until(e, (s) => s.stageId === 'shipped');
    expect(e.getSnapshot().stageId).toBe('shipped');
  });

  it('clamps explore at the timeline end without a gate snapshot', () => {
    const e = contentEngine();
    e.jumpTo('explore');
    for (let i = 0; i < 840; i += 1) {
      step(e);
      e.scrollBy(20);
    }
    expect(e.getSnapshot().stageId).toBe('explore');
    expect(e.getSnapshot().localProgress).toBeCloseTo(1, 2);
    expect(e.getSnapshot().gate).toBeNull();
  });

  it('jump to timeline matches scrolling there', () => {
    const segments = STAGES.map(toSegment);
    const jumped = createEngine({ segments, narrow: false, reducedMotion: true, loading: readyLoading() });
    jumped.jumpTo('timeline');
    step(jumped, 30);
    const scrolled = contentEngine();
    reachShippedGate(scrolled);
    holdFull(scrolled, 1.5);
    until(scrolled, (s) => s.stageId === 'stack' && s.localProgress > 0.96);
    holdFull(scrolled, 1.5);
    until(scrolled, (s) => s.stageId === 'timeline');
    expect(scrolled.getSnapshot().stageIndex).toBe(jumped.getSnapshot().stageIndex);
    expect(scrolled.getSnapshot().localProgress).toBeCloseTo(jumped.getSnapshot().localProgress, 2);
  });
});