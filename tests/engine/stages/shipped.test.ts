import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { stageCopy } from '../../../src/content/stage-copy';
import { shippedStage } from '../../../src/engine/stages/shipped/shipped-stage';
import { shippedVars } from '../../../src/engine/stages/shipped/shipped-vars';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const fixture = buildSnapshot(snapshotFixture, 'en');
const ids = ['a', 'b', 'c'];
const base = {
  ...fixture,
  projects: ids.map((id) => ({ ...fixture.projects[0]!, id })),
  stageContent: ids.map((id, i) => ({ stage_id: 'shipped', slot: 'featured', ref_table: 'project', ref_id: id, sort: i + 1 })),
};
const render = (snapshot: typeof base) =>
  renderToStaticMarkup(shippedStage(snapshot).Component({ ctx: { snapshot, locale: 'en' } as StageContext }));

describe('shippedVars', () => {
  it('lands one card at t=0.5 of three', () => {
    const v = shippedVars(0.5, 3);
    expect(v['--shipped']).toBe(1);
    expect(v['--card-0']).toBe(1);
    expect(v['--card-1']).toBe(0);
  });
  it('lands all at t=1', () => {
    expect(shippedVars(1, 3)['--shipped']).toBe(3);
  });
  it('count 0 shows zero', () => {
    expect(shippedVars(1, 0)).toEqual({ '--shipped': 0 });
  });
  it('hold maps to --hold', () => {
    expect(shippedStage(base).hold?.(0.4)).toEqual({ '--hold': 0.4 });
  });
});

describe('shippedVars walk', () => {
  it('walks card i over [mark - 0.2, mark]', () => {
    expect(shippedVars(0.05, 3)['--walk-0']).toBeCloseTo(0);
    expect(shippedVars(0.15, 3)['--walk-0']).toBeCloseTo(0.5);
    expect(shippedVars(0.25, 3)['--walk-0']).toBeCloseTo(1);
    expect(shippedVars(0.25, 3)['--walk-1']).toBe(0);
  });
  it('vars(1) walks every card', () => {
    const v = shippedVars(1, 3);
    for (let i = 0; i < 3; i += 1) expect(v[`--walk-${i}`]).toBe(1);
  });
});

describe('shippedStage', () => {
  it('closes the featured count over vars', () => {
    expect(shippedStage(base).vars(1)['--shipped']).toBe(3);
    expect(shippedStage({ ...base, stageContent: [] }).vars(1)['--shipped']).toBe(0);
  });
});

describe('shipped markup', () => {
  it('draws a card per featured project and the three characters', () => {
    const html = render(base);
    expect(html.match(/shipped__card /g)?.length).toBe(3);
    for (const c of ['new_yellow', 'new_blue', 'new_red']) expect(html).toContain(`${c}.png`);
    expect(html).toContain(stageCopy(base, 'en', 'shipped')['game-label']);
  });
  it('gives each card a carrier cycling the three characters with its walk var', () => {
    const html = render({ ...base, projects: [...base.projects, { ...base.projects[0]!, id: 'd' }], stageContent: [...base.stageContent, { ...base.stageContent[0]!, ref_id: 'd', sort: 4 }] });
    expect(html.match(/shipped__carrier/g)?.length).toBe(4);
    expect(html).toContain('--walk-2');
    expect(html.indexOf('new_yellow')).toBeLessThan(html.indexOf('new_blue'));
  });
  it('has no card without featured refs', () => {
    const html = render({ ...base, stageContent: [] });
    expect(html).not.toContain('shipped__card ');
    expect(html).toContain('new_blue.png');
  });
});
