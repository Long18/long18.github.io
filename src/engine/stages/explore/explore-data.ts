export type ExploreMarkerCategory = 'game' | 'web' | 'app' | 'contact';

export type ExploreMarkerSpec = {
  id: string;
  category: ExploreMarkerCategory;
};

export type ExploreViewData = {
  markers: ExploreMarkerSpec[];
};

const GAME_FIXTURE_COUNT = 6;

function fixtureGames(): ExploreMarkerSpec[] {
  const markers: ExploreMarkerSpec[] = [];
  for (let i = 0; i < GAME_FIXTURE_COUNT; i += 1) {
    markers.push({ id: `game-fixture-${i}`, category: 'game' });
  }
  return markers;
}

export const exploreViewDataDefault: ExploreViewData = {
  markers: [
    { id: 'contact-fixture', category: 'contact' },
    { id: 'web-fixture-1', category: 'web' },
    { id: 'web-fixture-2', category: 'web' },
    { id: 'app-fixture-1', category: 'app' },
    { id: 'app-fixture-2', category: 'app' },
    ...fixtureGames(),
  ],
};