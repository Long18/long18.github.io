import { defaultExploreMapRow } from '../../../../content/explore-map-defaults';
import type { ContentSnapshot } from '../../../../content/snapshot/build-snapshot';

/** The map the snapshot holds, or the built-in default while the admin has published none. */
export function exploreMapData(snapshot: ContentSnapshot) {
  const row = snapshot.exploreMap;
  return {
    zones: row?.zones ?? defaultExploreMapRow.zones,
    roads: row?.roads ?? defaultExploreMapRow.roads,
    props: row?.props ?? defaultExploreMapRow.props,
    model_path: row?.model_path ?? defaultExploreMapRow.model_path,
  };
}
