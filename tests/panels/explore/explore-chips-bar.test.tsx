import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { ExploreChips } from '../../../src/panels/explore/explore-chips';
import {
  exploreCategoryChips,
  publishedExploreProjects,
} from '../../../src/panels/explore/explore-projects';
import { ExplorePanel } from '../../../src/panels/explore/explore-panel';

describe('Explore chips bar', () => {
  const snapshot = buildSnapshot(snapshotFixture, 'en');
  const projects = publishedExploreProjects(snapshot);
  const chips = exploreCategoryChips(snapshot, projects);

  it('keeps category radiogroup labels and keyboard inputs', () => {
    const html = renderToString(
      <ExploreChips
        allLabel="All"
        allCount={projects.length}
        ariaLabel="Project category"
        chips={chips}
        selectedId="all"
        onSelect={() => {}}
      />,
    );
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('aria-label="Project category"');
    expect(html).toContain('type="radio"');
    expect(html).toContain('name="explore-category"');
    expect(html).toContain(`explore-chips__count">${projects.length}`);
    for (const chip of chips) {
      expect(html).toContain(chip.label);
      expect(html).toContain(`explore-chips__count">${chip.count}`);
    }
  });

  it('places chips in the top bar ahead of the list toggle on the map view', () => {
    const html = renderToString(
      <ExplorePanel
        locale="en"
        snapshot={snapshot}
        allChipLabel="All"
        localProgress={1}
        beatStart={0}
        beatEnd={1}
      />,
    );
    expect(html).toContain('explore-panel__bar');
    expect(html).toContain('data-view="city"');
    const barStart = html.indexOf('explore-panel__bar');
    expect(barStart).toBeGreaterThanOrEqual(0);
    const chipsAt = html.indexOf('role="radiogroup"', barStart);
    const listAt = html.indexOf('explore-panel__view-toggle', barStart);
    expect(chipsAt).toBeGreaterThanOrEqual(barStart);
    expect(listAt).toBeGreaterThan(chipsAt);
    expect(html).toContain('List');
    expect(html).toContain('explore-panel__controls');
  });
});