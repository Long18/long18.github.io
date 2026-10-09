import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { flippedCount, toggleFlip } from '../../../src/engine/stages/stack/stack-flip';
import { StackBoard } from '../../../src/engine/stages/stack/stack-board';
import { stackStage } from '../../../src/engine/stages/stack/stack-stage';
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
  it('lands every coin at t=1', () => {
    expect(stackVars(1, 4)).toEqual({ '--coin-0': 1, '--coin-1': 1, '--coin-2': 1, '--coin-3': 1 });
  });
  it('drops coins in order and writes nothing for count 0', () => {
    const v = stackVars(0.2, 4);
    expect(v['--coin-0']).toBeGreaterThan(v['--coin-3']!);
    expect(v['--coin-3']).toBe(0);
    expect(stackVars(1, 0)).toEqual({});
  });
  it('hold maps to --hold', () => {
    expect(stackStage(base).hold?.(0.4)).toEqual({ '--hold': 0.4 });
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
  it('StackBoard starts at 0 flipped and ignores coins outside the three groups', () => {
    const odd = { ...base, skills: base.skills.map((s, i) => (i === 0 ? { ...s, group: 'soft' as const } : s)) };
    const coins = stageDataStack(odd).coins.length;
    expect(coins).toBe(3);
    const html = renderToStaticMarkup(<StackBoard ctx={{ snapshot: odd, locale: 'en' } as StageContext} />);
    expect(html).toContain('0 / 3');
    expect(html.match(/<button/g)?.length).toBe(3);
  });
  it('draws marks in ink, not brand colour', () => {
    expect(render(base)).not.toMatch(/fill="#[0-9A-Fa-f]{6}"/);
  });
});
