/** Explore map schema — validates snapshot exploreMap against defaults. */
import type { ExploreMapDefaults } from '../explore-map-defaults';

/** One pin row from the admin panel / Supabase. */
export type ExploreMapPinRow = {
  id: string;
  u: number;
  v: number;
  category_id: string;
  project_id: string;
  order: number;
};

export const EXPLORE_MAP_SCHEMA = {
  bounds: { minX: 'number', maxX: 'number', minZ: 'number', maxZ: 'number' },
  districts: { cols: 'number', rows: 'number', padding: 'number' },
  roads: { mainWidth: 'number', sideWidth: 'number', junctionRadius: 'number' },
  buildings: { minHeight: 'number', maxHeight: 'number', footprintMin: 'number', footprintMax: 'number' },
  pins: { maxCount: 'number', iconSize: 'number' },
  camera: { minHeight: 'number', maxHeight: 'number', defaultHeight: 'number' },
} as const satisfies Record<keyof ExploreMapDefaults, Record<string, string>>;

export type ExploreMapSchema = typeof EXPLORE_MAP_SCHEMA;

/** Validate explore map config (dev only — stripped in prod). */
export function validateExploreMap(config: unknown): config is ExploreMapDefaults {
  if (!config || typeof config !== 'object') return false;
  const c = config as Record<string, unknown>;
  for (const [key, shape] of Object.entries(EXPLORE_MAP_SCHEMA)) {
    if (!(key in c) || typeof c[key] !== 'object' || c[key] === null) return false;
    const obj = c[key] as Record<string, unknown>;
    for (const field of Object.keys(shape)) {
      if (!(field in obj) || typeof obj[field] !== 'number') return false;
    }
  }
  return true;
}