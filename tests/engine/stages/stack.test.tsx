import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { flippedCount, toggleFlip } from '../../../src/engine/stages/stack/stack-flip';
import { StackBoard } from '../../../src/engine/stages/stack/stack-board';
import { stackStage } from '../../../src/engine/stages/stack/stack-stage';
import { StackCoinFace } from '../../../src/engine/stages/stack/stack-coin-face';
import { StackWalker } from '../../../src/engine/stages/stack/stack-walker';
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
  it('starts empty, walks and drops in order, and writes nothing for count 0', () => {
    expect(stackVars(0, 4)['--carry-0']).toBe(0);
    const v = stackVars(0.3, 6);
    expect(v['--carry-0']).toBeGreaterThanOrEqual(v['--carry-5']!);
    expect(v['--drop-0']).toBeGreaterThanOrEqual(v['--drop-5']!);
    expect(v['--drop-5']).toBe(0);
    expect(stackVars(1, 0)).toEqual({});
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

describe('stack markup', () => {
  it('has one named, pointer-only button per coin and a 0 / n counter', () => {
    const coins = stageDataStack(base).coins;
    expect(coins.length).toBeGreaterThan(0);
    const html = render(base);
    for (const c of coins) expect(html).toContain(`aria-label="${c.name}"`);
    expect(html.match(/<button/g)?.length).toBe(coins.length);
    expect(html).toContain(`0 / ${coins.length}`);
    expect(html).toContain('tabindex="-1"');
  });
  it('has no coin buttons without coin refs', () => {
    const html = render({ ...base, stageContent: [] });
    expect(html).not.toContain('<button');
    expect(html).toContain('0 / 0');
  });
});

describe('carried coin and hit box', () => {
  it('walker holds the same face as the landed coin', () => {
    const skill = stageDataStack(base).coins[0]!;
    const face = /<span class="stack__face">.*<\/span><\/span>|<span class="stack__face">.*?<\/svg><\/span>/.exec(renderToStaticMarkup(<StackCoinFace skill={skill} />))![0];
    expect(renderToStaticMarkup(<StackWalker index={0} skill={skill} />)).toContain(face);
  });
  it('coins are sized from the row count and read the drop var (CSS zeroes the scale at 0)', () => {
    const html = render(base);
    expect(html).toContain('--rows:1');
    expect(html).toContain('var(--drop-0, 1)');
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
  it('StackBoard starts at 0 flipped and counts every coin whatever its group', () => {
    const odd = { ...base, skills: base.skills.map((s, i) => (i === 0 ? { ...s, group: 'soft' as const } : s)) };
    const coins = stageDataStack(odd).coins.length;
    expect(coins).toBe(3);
    const html = renderToStaticMarkup(<StackBoard ctx={{ snapshot: odd, locale: 'en' } as StageContext} />);
    expect(html).toContain('0 / 3');
    expect(html.match(/<button/g)?.length).toBe(3);
  });
  it('draws a pool, one walker per coin cycling the three characters, and a held coin', () => {
    const html = render(base);
    expect(html).toContain('stack__pool');
    expect(html.match(/stack__walker"/g)?.length).toBe(4);
    for (const n of ['new_yellow', 'new_blue', 'new_red']) expect(html).toContain(n);
    expect(html).toContain('--carry-0');
    expect(html).toContain('--drop-3');
  });
  it('draws marks in ink, not brand colour', () => {
    expect(render(base)).not.toMatch(/fill="#[0-9A-Fa-f]{6}"/);
  });
});
