import { describe, expect, it } from 'vitest';

import { formatLoadCount, hudDataState, rulerProgress } from '../../src/hud/hud-view';

describe('hud view', () => {
  it('maps the snapshot phase and keeps menu local', () => {
    expect(hudDataState('running', false)).toBe('running');
    expect(hudDataState('jumping', false)).toBe('running');
    expect(hudDataState('loading', false)).toBe('loading');
    expect(hudDataState('gate', false)).toBe('gate');
    expect(hudDataState('loading', true)).toBe('menu');
  });

  it('formats the loader the way the backdrop counter does', () => {
    expect(formatLoadCount(0)).toBe('000');
    expect(formatLoadCount(0.08)).toBe('008');
    expect(formatLoadCount(1)).toBe('100');
  });

  it('places the ruler from the prototype major marks', () => {
    const marks = [0, 0.2, 0.45, 0.7, 0.95];
    expect(rulerProgress(0, 0, marks)).toBe(0);
    expect(rulerProgress(0, 0.5, marks)).toBeCloseTo(0.1);
    expect(rulerProgress(1, 0, marks)).toBeCloseTo(0.2);
  });
});
