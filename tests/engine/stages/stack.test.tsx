import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { flippedCount, toggleFlip } from '../../../src/engine/stages/stack/stack-flip';
import { stackStage } from '../../../src/engine/stages/stack/stack-stage';
import { coinSlot } from '../../../src/engine/stages/stack/stack-slot';
import { stackVars } from '../../../src/engine/stages/stack/stack-vars';
import { stageDataStack } from '../../../src/engine/stages/stage-data';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const fixture = buildSnapshot(snapshotFixture, 'en');
const skills = ['a', 'b', 'c', 'd'].map((id, i) => ({
  ...fixture.skills[0]!,
  id,
  name: `Skill ${id}`,
  group: (['engine', 'language', 'tool', 'tool'] as const)[i]!,
}));
const base = {
  ...fixture,
  skills,
  stageContent: skills.map((s, i) => ({ stage_id: 'stack', slot: 'coins', ref_table: 'skill', ref_id: s.id, sort: i + 1 })),
};
const render = (snapshot: typeof base) =>
  renderToStaticMarkup(stackStage(snapshot).Component({ ctx: { snapshot, locale: 'en' } as StageContext }));

describe('stackVars', () => {
  it('carries and drops every coin by t=1', () => {
    const v = stackVars(1, 3);
    for (let i = 0; i < 3; i += 1) {
      expect(v[`--carry-${i}`]).toBe(1);
      expect(v[`--drop-${i}`]).toBe(1);
      expect(v[`--gave-${i}`]).toBe(1);
    }
  });
  it('starts empty, walks and drops in order, and counts zero for count 0', () => {
    expect(stackVars(0, 4)['--carry-0']).toBe(0);
    const v = stackVars(0.3, 6);
    expect(v['--carry-0']).toBeGreaterThanOrEqual(v['--carry-5']!);
    expect(v['--drop-0']).toBeGreaterThanOrEqual(v['--drop-5']!);
    expect(v['--drop-5']).toBe(0);
    expect(stackVars(1, 0)).toEqual({ '--collected': 0 });
    expect(stackVars(1, 4)['--collected']).toBe(4);
  });
  it('windows are monotonic in time and a coin drops only after it is carried', () => {
    for (let i = 0; i < 4; i += 1) {
      let prev = [0, 0];
      for (let k = 0; k <= 20; k += 1) {
        const v = stackVars(k / 20, 4);
        const cur = [v[`--carry-${i}`]!, v[`--drop-${i}`]!];
        expect(cur[0]).toBeGreaterThanOrEqual(prev[0]!);
        expect(cur[1]).toBeGreaterThanOrEqual(prev[1]!);
        if (cur[1]! > 0) expect(cur[0]).toBe(1);
        prev = cur;
      }
    }
  });
  it('hold maps to --hold', () => {
    expect(stackStage(base).hold?.(0.4)).toEqual({ '--hold': 0.4 });
  });
});

describe('coinSlot', () => {
  it('is deterministic, alternates sides and fills rows of six', () => {
    expect(coinSlot(0)).toEqual(coinSlot(0));
    expect(coinSlot(0).side).toBe(-1);
    expect(coinSlot(1).side).toBe(1);
    expect(coinSlot(5)).toMatchObject({ col: 5, row: 0 });
    expect(coinSlot(6)).toMatchObject({ col: 0, row: 1 });
  });
});

// §14: the basin and coins are drawn by the world set; the DOM keeps the skills counter.
describe('stack markup', () => {
  it('draws no counter and no DOM coins', () => {
    const html = render(base);
    expect(html).not.toContain('stack__count');
    expect(html).not.toContain('<button');
    expect(html).not.toContain('data-actor-anchor');
  });
});

describe('stack flip', () => {
  it('toggling twice returns to zero and does not mutate', () => {
    const once = toggleFlip(new Set<string>(), 'a');
    expect(flippedCount(once, ['a', 'b'])).toBe(1);
    expect(flippedCount(toggleFlip(once, 'a'), ['a', 'b'])).toBe(0);
    expect(once.size).toBe(1);
  });
  it('counts only coins that render', () => {
    expect(flippedCount(new Set(['a', 'gone']), ['a', 'b'])).toBe(1);
  });
  it('counts every coin whatever its group', () => {
    const odd = { ...base, skills: base.skills.map((s, i) => (i === 0 ? { ...s, group: 'soft' as const } : s)) };
    expect(stageDataStack(odd).coins.length).toBe(3);
  });
  it('draws marks in ink, not brand colour', () => {
    expect(render(base)).not.toMatch(/fill="#[0-9A-Fa-f]{6}"/);
  });
});
