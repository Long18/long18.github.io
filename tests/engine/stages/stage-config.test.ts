import { describe, expect, it } from 'vitest';

import { resolveStageConfig } from '../../../src/engine/stages/stage-config';

describe('resolveStageConfig', () => {
  const base = {
    length: 250,
    camera: { dolly: 1, turn: 0.25 },
    counts: { particles: 100 },
  };

  const low = {
    counts: { particles: 20 },
    camera: { dolly: 0.5 },
  };

  it('returns base unchanged on high and medium tiers', () => {
    expect(resolveStageConfig(base, low, 'high')).toBe(base);
    expect(resolveStageConfig(base, low, 'medium')).toBe(base);
  });

  it('deep-merges low overrides on the low tier', () => {
    const resolved = resolveStageConfig(base, low, 'low');
    expect(resolved).toEqual({
      length: 250,
      camera: { dolly: 0.5, turn: 0.25 },
      counts: { particles: 20 },
    });
    expect(resolved).not.toBe(base);
  });

  it('replaces non-object leaves and does not merge arrays', () => {
    const withArray = { a: 1, tags: ['x', 'y'] as string[] };
    const lowOverride = { tags: ['z'] };
    expect(resolveStageConfig(withArray, lowOverride, 'low')).toEqual({ a: 1, tags: ['z'] });
  });
});