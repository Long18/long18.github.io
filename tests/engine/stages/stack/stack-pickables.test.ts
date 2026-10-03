import { describe, expect, it } from 'vitest';
import { Group, PerspectiveCamera } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { createStackView } from '../../../../src/engine/stages/stack';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

const palette: StagePalette = {
  ink: '#1a1a1a',
  inkRaised: '#333333',
  paper: '#f5f1e8',
  paperSunk: '#e8e0d0',
  accentSoft: '#ffe8a3',
  accent: '#ffd54f',
  accentStrong: '#f0b429',
  signal: '#e85d04',
};

function makeContext(): StageContext {
  return {
    root: new Group(),
    camera: new PerspectiveCamera(30, 16 / 9, 0.1, 100),
    tier: 'high',
    reducedMotion: true,
    narrow: false,
    palette,
    tracker: createDisposalTracker(),
    subjectFrameDistance: { value: 5 },
  };
}

describe('stack pickables', () => {
  it('does not grow the coin ring list when pickables is called repeatedly', async () => {
    const ctx = makeContext();
    const view = createStackView();
    await view.build(ctx, ctx.tracker.signal);
    view.enter();
    view.scrub(0);

    const coinCount = view.pickables().filter((o) =>
      String(o.userData.pickId ?? '').startsWith('coin-'),
    ).length;

    for (let i = 0; i < 8; i += 1) view.pickables();

    const picksAfter = view.pickables();
    expect(
      picksAfter.filter((o) => String(o.userData.pickId ?? '').startsWith('coin-')).length,
    ).toBe(coinCount);

    view.update(1 / 60, 0);
    view.scrub(0.1);

    const measure = view.subject?.();
    const workshop = Array.isArray(measure) ? measure[0] : measure;
    expect(workshop).toBeDefined();
    expect(Number.isFinite(workshop!.scale.x)).toBe(true);
    expect(workshop!.scale.x).toBeGreaterThan(0);

    view.teardown();
    ctx.tracker.release();
  });
});