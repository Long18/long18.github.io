import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { bedFrequency } from '../../src/engine/audio/stage-bed';
import { stageView } from '../../src/panels/stage-view-model';
import { listPages } from '../../src/plain/plain-page-list';

describe('stage copy and plain pages', () => {
  const snapshot = buildSnapshot(snapshotFixture, 'en');

  it('gives each stage a corner title, a counter and beat phrases', () => {
    const shipped = stageView(snapshot, '2', 0.5);
    expect(shipped.kind).toBe('shipped');
    expect(shipped.title).toBe('Shipped');
    expect(shipped.counter?.label).toBe('SHIPPED');
    expect(shipped.allProjects).toBe('See all projects');
    expect(shipped.beats.map((beat) => beat.text)).toContain('Ice Breaking Battle');
    const explore = stageView(snapshot, '5', 0);
    expect(explore.counter).toBeNull();
    expect(explore.beats).toEqual([]);
    expect(explore.tiles.length).toBeGreaterThan(0);
  });

  it('counts the year the timeline road has reached', () => {
    const view = stageView(snapshot, '4', 1);
    expect(view.counter?.value).toMatch(/^\d{4}$/);
  });

  it('lists a plain page for every published project in both locales', () => {
    const pages = listPages(snapshot);
    expect(pages.some((page) => page.path === '/projects/live-app/' && page.routeId === 'project')).toBe(true);
    expect(pages.some((page) => page.path === '/vi/about/')).toBe(true);
    expect(pages.some((page) => page.slug === 'hidden')).toBe(false);
  });

  it('gives each stage its own bed note', () => {
    expect(bedFrequency('3')).not.toBe(bedFrequency('1'));
    expect(bedFrequency('missing')).toBe(bedFrequency('1'));
  });

  it('lists Explore tiles newest first, the road read backwards', () => {
    const real = loadSnapshot('en');
    const years = stageView(real, '5', 0).tiles.map((tile) => real.projects.find((p) => p.slug === tile.slug)!.started_on);
    expect([...years].sort().reverse()).toEqual(years);
  });
});
