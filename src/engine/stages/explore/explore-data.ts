export type ExploreMarkerCategory = 'game' | 'web' | 'app' | 'contact';

export type ExploreMarkerSpec = {
  id: string;
  category: ExploreMarkerCategory;
};

export type ExploreViewData = {
  markers: ExploreMarkerSpec[];
};
