/** Default explore map configuration — overridable by snapshot. */
export const EXPLORE_MAP_DEFAULTS = {
  /** World bounds in metres. */
  bounds: { minX: -120, maxX: 120, minZ: -120, maxZ: 120 },
  /** District grid. */
  districts: { cols: 8, rows: 8, padding: 4 },
  /** Road network. */
  roads: { mainWidth: 6, sideWidth: 3, junctionRadius: 8 },
  /** Building defaults. */
  buildings: { minHeight: 3, maxHeight: 12, footprintMin: 8, footprintMax: 20 },
  /** Landmark pins. */
  pins: { maxCount: 24, iconSize: 1.5 },
  /** Camera. */
  camera: { minHeight: 15, maxHeight: 80, defaultHeight: 35 },
} as const;

export type ExploreMapDefaults = typeof EXPLORE_MAP_DEFAULTS;

/** Extended explore map with zones, props and model path from the snapshot. */
export type ExploreMapRow = ExploreMapDefaults & {
  zones?: { id: string; color: number | string; poly: [number, number][]; pond: [number, number][] | null }[];
  props?: { x: number; z: number; type: string }[];
  model_path?: string;
  pinRows?: ExploreMapPinRow[];
};

/** Default explore map row with all optional fields empty. */
export const defaultExploreMapRow: ExploreMapRow = {
  ...EXPLORE_MAP_DEFAULTS,
  zones: [],
  props: [],
  model_path: '',
  pinRows: [],
};

/** One pin row from the admin panel / Supabase. */
export type ExploreMapPinRow = {
  id: string;
  u: number;
  v: number;
  category_id: string;
  project_id: string;
  order: number;
};

/** One zone from the explore map. */
export type ExploreMapZone = {
  id: string;
  color: number | string;
  polygon: [number, number][];
  pond: [number, number][] | null;
};

/** One prop from the explore map. */
export type ExploreMapProp = {
  u: number;
  v: number;
  scale: number;
  kind: 'tree' | 'house' | 'rock' | 'water';
  /** @deprecated Use u/v instead */
  x?: number;
  /** @deprecated Use u/v instead */
  z?: number;
  /** @deprecated Use kind instead */
  type?: string;
};