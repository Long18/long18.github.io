import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { bedFrequency } from '../../src/engine/audio/stage-bed';
import { stageView } from '../../src/panels/stage-view-model';
import { listPages } from '../../src/plain/plain-page-list';

describe('stage copy and plain pages', () => {
  const snapshot = buildSnapshot(snapshotFixture, 'en');

  it('shows the second shipped card in the middle of the stage', () => {
    const view = stageView(snapshot, '2', 0.5);
    expect(view.kind).toBe('shipped');
    if (view.kind !== 'shipped') return;
    expect(view.card.title).toBe('Ice Breaking Battle');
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
});
