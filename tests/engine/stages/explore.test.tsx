import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { ExploreMarkerCard } from '../../../src/engine/stages/explore/explore-marker-card';
import { setExploreMode } from '../../../src/engine/stages/explore/explore-mode';
import { exploreStage } from '../../../src/engine/stages/explore/explore-stage';
import type { StageContext } from '../../../src/engine/stages/stage-view';

const fixture = buildSnapshot(snapshotFixture, 'en');
const render = (snapshot: typeof fixture) =>
  renderToStaticMarkup(exploreStage().Component({ ctx: { snapshot, locale: 'en', tier: 'high' } as unknown as StageContext }));

describe('exploreStage', () => {
  afterEach(() => setExploreMode('cards'));

  it('opens on the card floor, inside the same inked frame as the map', () => {
    const html = render(fixture);
    expect(html).toContain('explore-map explore-map--cards');
    expect(html).toContain('floor__plain'); // the server and first paint: the projects as plain links
    expect(html).not.toContain('explore-map__input');
  });

  it('renders the map\'s full-viewport input layer, without SVG markers, once the toggle says map', () => {
    setExploreMode('map');
    const html = render(fixture);
    expect(html).toContain('explore-map__input');
    expect(html).not.toContain('explore-map__marker');
    expect(html).not.toContain('explore-map__art');
  });

  it('exposes a camera path and updates pan each frame', () => {
    const view = exploreStage();
    expect(view.cameraPath).toBeTypeOf('function');
    expect(view.vars(1)).toEqual({ '--t': 1 });
    const first = view.update!(1 / 60);
    expect(first).toEqual({ '--t': 1 });
    expect(view.update!(1 / 60)).toBe(first);
  });

  it('prints the project cover and stack on the marker card in original colours', () => {
    const base = fixture.projects[0]!;
    const card = (p: typeof base) =>
      renderToStaticMarkup(
        <ExploreMarkerCard
          project={p}
          categoryLabel="Game"
          screen={{ x: 400, y: 300 }}
          bounds={{ w: 1000, h: 800 }}
          openLabel="Open the project"
          low={false}
        />,
      );
    const withCover = { ...base, cover: { asset_path: '/assets/x/cover.png' } as typeof base.cover, hero: null };
    const html = card(withCover);
    expect(html).toContain('src="/assets/x/cover.png"');
    expect(html).toContain('explore-map__chips');
    expect(card({ ...base, cover: null, hero: null })).not.toContain('<img');
  });
});