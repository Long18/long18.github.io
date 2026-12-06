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