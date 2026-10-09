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
  it('has no card without featured refs', () => {
    const html = render({ ...base, stageContent: [] });
    expect(html).not.toContain('shipped__card ');
    expect(html).toContain('new_blue.png');
  });
});
