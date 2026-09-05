import { describe, expect, it } from 'vitest';

import {
  COVER_SPECS,
  coverSpec,
  defaultCover,
} from '../../../src/engine/core/covers/cover-kind';
import { createHandover } from '../../../src/engine/core/covers/handover';

const HANDOVER_S = 1.2;

describe('COVER_SPECS', () => {
  it('matches the prototype swap and capture rules', () => {
    expect(COVER_SPECS.paper).toEqual({ swapAt: 0.5, needsOutgoingFrame: false });
    expect(COVER_SPECS.shatter).toEqual({ swapAt: 0, needsOutgoingFrame: true });
    expect(COVER_SPECS.tunnel).toEqual({ swapAt: 0.75, needsOutgoingFrame: false });
    expect(COVER_SPECS.cut).toEqual({ swapAt: 0, needsOutgoingFrame: false });
  });

  it('returns the same values through coverSpec', () => {
    expect(coverSpec('tunnel')).toBe(COVER_SPECS.tunnel);
  });
});

describe('defaultCover', () => {
  it('maps reference gate covers by stage index', () => {
    expect(defaultCover(1)).toBe('paper');
    expect(defaultCover(2)).toBe('shatter');
    expect(defaultCover(3)).toBe('tunnel');
    expect(defaultCover(4)).toBe('cut');
    expect(defaultCover(0)).toBe('paper');
    expect(defaultCover(5)).toBe('paper');
  });
});

describe('createHandover', () => {
  it('finishes cut on the first step', () => {
    const handover = createHandover('cut', { reducedMotion: false });
    expect(handover.step(0)).toEqual({ t: 1, swapped: true, done: true });
  });

  it('forces cut when reduced motion is on', () => {
    const handover = createHandover('tunnel', { reducedMotion: true });
    expect(handover.step(0.016)).toEqual({ t: 1, swapped: true, done: true });
  });

  it('swaps paper at the midpoint of the hand-over', () => {
    const handover = createHandover('paper', { reducedMotion: false });
    let state = handover.step(0.5 * HANDOVER_S - 0.001);
    expect(state.t).toBeLessThan(0.5);
    expect(state.swapped).toBe(false);
    state = handover.step(0.002);
    expect(state.t).toBeGreaterThanOrEqual(0.5);
    expect(state.swapped).toBe(true);
  });

  it('swaps tunnel at 75% progress', () => {
    const handover = createHandover('tunnel', { reducedMotion: false });
    let state = handover.step(0.75 * HANDOVER_S - 0.001);
    expect(state.t).toBeLessThan(0.75);
    expect(state.swapped).toBe(false);
    state = handover.step(0.002);
    expect(state.swapped).toBe(true);
  });

  it('waits for frameKept before shatter swap when under the capture deadline', () => {
    const handover = createHandover('shatter', { reducedMotion: false });
    let state = handover.step(0.1);
    expect(state.t).toBe(0);
    expect(state.swapped).toBe(false);
    handover.frameKept();
    state = handover.step(0);
    expect(state.swapped).toBe(true);
  });

  it('swaps shatter after 0.25 s without frameKept', () => {
    const handover = createHandover('shatter', { reducedMotion: false });
    const state = handover.step(0.25);
    expect(state.swapped).toBe(true);
    expect(state.t).toBeCloseTo(0.25 / HANDOVER_S, 5);
  });

  it('reaches done after 1.2 s of elapsed hand-over time', () => {
    const handover = createHandover('paper', { reducedMotion: false });
    let state = { t: 0, swapped: false, done: false };
    let elapsed = 0;
    while (!state.done) {
      const dt = 1 / 60;
      elapsed += dt;
      state = handover.step(dt);
    }
    expect(elapsed).toBeGreaterThanOrEqual(HANDOVER_S);
    expect(state.t).toBe(1);
    expect(state.done).toBe(true);
  });
});