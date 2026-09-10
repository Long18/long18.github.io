import { describe, expect, it } from 'vitest';

import { STAGES } from '../../../src/content/stages';
import {
  RULER_TICKS_PER_WINDOW,
  rulerTicks,
} from '../../../src/hud/ruler/ruler-ticks';

describe('rulerTicks', () => {
  it('allocates 120 ticks on wide viewports for content STAGES', () => {
    const layout = rulerTicks(STAGES, false);
    expect(layout.tickCount).toBe(120);
    expect(layout.tickGapPx).toBe(12);
    expect(layout.windowPx).toBe(300);
    expect(layout.tickCount).toBeGreaterThanOrEqual(RULER_TICKS_PER_WINDOW);
  });

  it('scales tick count down when narrow', () => {
    const wide = rulerTicks(STAGES, false).tickCount;
    const narrow = rulerTicks(STAGES, true).tickCount;
    expect(narrow).toBeLessThan(wide);
    expect(narrow).toBe(84);
  });

  it('lists five jumpable stages with LV labels', () => {
    const layout = rulerTicks(STAGES, false);
    expect(layout.jumpStageIds).toEqual([
      'player',
      'shipped',
      'stack',
      'timeline',
      'explore',
    ]);
    expect(layout.majors.map((m) => m.level)).toEqual([
      '01',
      '02',
      '03',
      '04',
      '05',
    ]);
  });

  it('gives each content stage a timeline bar weight', () => {
    const layout = rulerTicks(STAGES, false);
    expect(layout.bars).toHaveLength(STAGES.length);
    const weightSum = layout.bars.reduce((sum, bar) => sum + bar.weight, 0);
    expect(weightSum).toBeCloseTo(1, 5);
  });
});