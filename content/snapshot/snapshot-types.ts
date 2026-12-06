/** Re-export snapshot types from the src folder for use by shared packages. */
export type {
  ContentSnapshot,
  ResolvedProject,
  ResolvedExploreMap,
  ResolvedExploreMapZone,
} from '../../src/content/snapshot/snapshot-types';
export type { SnapshotLocale } from '../../src/content/snapshot/resolve-i18n';
export type { ExploreMapPinRow, ExploreMapProp, ExploreMapRow, ExploreMapZone } from '../../src/content/schema/explore-map';
export type { StageContentRow } from '../../src/content/schema';