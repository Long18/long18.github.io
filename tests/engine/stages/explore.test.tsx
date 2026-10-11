import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { ExploreMarkerCard } from '../../../src/engine/stages/explore/explore-marker-card';
import { exploreStage } from '../../../src/engine/stages/explore/explore-stage';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const fixture = buildSnapshot(snapshotFixture, 'en');
const render = (snapshot: typeof fixture) =>
  renderToStaticMarkup(exploreStage().Component({ ctx: { snapshot, locale: 'en', tier: 'high' } as unknown as StageContext }));

describe('exploreStage', () => {
  it('draws one pointer-only marker per published project', () => {
    const html = render(fixture);
    const published = fixture.projects.filter((p) => p.published).length;
    expect(published).toBeGreaterThan(0);
    expect(html.match(/class="explore-map__marker"/g)).toHaveLength(published);
    expect(html).toContain('tabindex="-1"');
    expect(html).toContain('cursor_lens.png');
  });

  it('draws the map with no markers when there are no projects', () => {
    const html = render({ ...fixture, projects: [] });
    expect(html).toContain('explore-map__art');
    expect(html).not.toContain('explore-map__marker');
  });

  it('writes the pan every frame and covers those keys in vars', () => {
    const view = exploreStage();
    expect(view.vars(1)).toEqual({ '--t': 1, '--x': 0, '--y': 0, '--zoom': 1 });
    const first = view.update!(1 / 60);
    expect(first).toEqual({ '--x': 0, '--y': 0, '--zoom': 1 });
    expect(view.update!(1 / 60)).toBe(first);
  });

  it('prints the project cover on the marker card in its own colours, and none without a cover', () => {
    const base = fixture.projects[0]!;
    const card = (p: typeof base) =>
      renderToStaticMarkup(<ExploreMarkerCard project={p} label="Game" spot={{ x: 0.5, y: 0.5 }} low={false} />);
    const withCover = { ...base, cover: { asset_path: '/assets/x/cover.png' } as typeof base.cover, hero: null };
    const html = card(withCover);
    expect(html).toContain('src="/assets/x/cover.png"');
    expect(html).toContain('ink-photo');
    expect(card({ ...base, cover: null, hero: null })).not.toContain('<img');
  });
});
