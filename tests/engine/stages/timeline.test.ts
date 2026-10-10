import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { timelineData } from '../../../src/engine/stages/timeline/timeline-snapshot-data';
import { timelineStage } from '../../../src/engine/stages/timeline/timeline-stage';
import { activeYear, timelineVars } from '../../../src/engine/stages/timeline/timeline-vars';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const fixture = buildSnapshot(snapshotFixture, 'en');
const row = (id: string, started_on: string) => ({ ...fixture.experience[0]!, id, started_on });
const base = {
  ...fixture,
  experience: [row('a', '2018-09-01'), row('b', '2020-01-01'), row('c', '2024-05-01'), row('d', '2024-07-01')],
  education: [],
};
const render = (snapshot: typeof base) =>
  renderToStaticMarkup(timelineStage(snapshot).Component({ ctx: { snapshot, locale: 'en', tier: 'high' } as unknown as StageContext }));

describe('activeYear', () => {
  const years = [2018, 2020, 2024];
  it('picks the year at floor(t * n), clamped', () => {
    expect(activeYear(years, 0)).toBe(2018);
    expect(activeYear(years, 0.5)).toBe(2020);
    expect(activeYear(years, 1)).toBe(2024);
  });
  it('follows the sign marks: the current sign is the last one the runner reached', () => {
    const four = [2018, 2020, 2024, 2025];
    expect(activeYear(four, 0.1)).toBe(2018);
    expect(activeYear(four, 0.374)).toBe(2018);
    expect(activeYear(four, 0.375)).toBe(2020);
    expect(activeYear(four, 1)).toBe(2025);
  });
  it('is null without years', () => {
    expect(activeYear([], 0.5)).toBeNull();
  });
});

describe('timelineVars', () => {
  it('draws the road with t and reports the active signpost', () => {
    expect(timelineVars(0.5, [2018, 2020, 2024])).toEqual({
      '--road': 0.5, '--active': 1, '--year': 2020, '--spawn-0': 1, '--spawn-1': 1, '--spawn-2': 0,
    });
    expect(timelineVars(1, [])).toEqual({ '--road': 1, '--active': 0, '--year': 0 });
  });
  it('spawns a sign exactly when t reaches its mark (i + 0.5) / n', () => {
    const years = [2018, 2020, 2024, 2025];
    expect(timelineVars(0.124, years)['--spawn-0']).toBe(0);
    expect(timelineVars(0.125, years)['--spawn-0']).toBe(1);
    expect(timelineVars(0.374, years)['--spawn-1']).toBe(0);
    expect(timelineVars(0.375, years)['--spawn-1']).toBe(1);
    const end = timelineVars(1, years);
    expect([0, 1, 2, 3].map((i) => end[`--spawn-${i}`])).toEqual([1, 1, 1, 1]);
  });
});

describe('timelineData', () => {
  it('lists distinct start years ascending', () => {
    expect(timelineData(base).years).toEqual([2018, 2020, 2024]);
  });
});

describe('timeline markup', () => {
  it('draws one road and a signpost and tip per year', () => {
    const html = render(base);
    expect(html.match(/pathLength="1"/g)?.length).toBe(1);
    expect(html.match(/timeline__sign /g)?.length).toBe(3);
    expect(html.match(/timeline__tip /g)?.length).toBe(3);
  });
  it('draws a runner and one spawned player per year, cycling the crew', () => {
    const html = render(base);
    expect(html.match(/timeline__runner"/g)?.length).toBe(1);
    expect(html.match(/timeline__spawn"/g)?.length).toBe(3);
    expect(html).toContain('new_yellow.png');
    expect(html).toContain('new_blue.png');
    expect(html).toContain('new_red.png');
  });
  it('still draws the road with no rows', () => {
    const html = render({ ...base, experience: [] });
    expect(html).toContain('pathLength="1"');
    expect(html).not.toContain('timeline__sign ');
    expect(timelineStage({ ...base, experience: [] }).vars(1)['--year']).toBe(0);
  });
});
