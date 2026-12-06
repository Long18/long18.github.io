import type { ContentSnapshot, ResolvedExploreMapZone, ExploreMapPinRow as SrcExploreMapPinRow, ExploreMapProp as SrcExploreMapProp } from '@long18/content/snapshot/snapshot-types';

interface ExploreMapData {
  zones: { id: string; color: number | string; polygon: [number, number][]; pond: [number, number][] | null }[];
  roads: { mainWidth: number; sideWidth: number; junctionRadius: number };
  props: SrcExploreMapProp[];
  model_path: string;
  pins: SrcExploreMapPinRow[];
}

/** The map the snapshot holds, or the built-in default while the admin has published none. */
export function exploreMapData(snapshot: ContentSnapshot): ExploreMapData {
  const map = snapshot.exploreMap;
  const zones = map?.zones ?? [];
  return {
    zones: zones.map((z: ResolvedExploreMapZone) => ({
      id: z.id,
      color: z.color,
      polygon: z.polygon,
      pond: null,
    })),
    roads: { mainWidth: 6, sideWidth: 3, junctionRadius: 8 },
    props: map?.props ?? [],
    model_path: map?.model_path ?? '',
    pins: snapshot.explorePins ?? [],
  };
}
