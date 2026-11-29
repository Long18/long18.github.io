import { explorePinUvFromIndex } from '../../../../src/content/explore-map-pin-layout';
import { buildSnapshot, type ContentSnapshot } from '../../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../../src/content/snapshot/fixture';

/** Start months of a full town: 31 buildings over seven years, with same-month ties. */
const STARTED = [
  '2020-03', '2020-06', '2021-01', '2021-07', '2021-07', '2021-12', '2022-05', '2022-07', '2023-01', '2023-01', '2023-01',
  '2023-02', '2023-05', '2023-06', '2024-07', '2024-09', '2025', '2025-01', '2025-04', '2025-06', '2025-09', '2025-09',
  '2026-01', '2026-01', '2026-03', '2026-05', '2026-07', '2026-07', '2026-08', '2026-10', '2026-11',
];

/**
 * A committed snapshot with a full town, so the explore tests do not depend on the git-ignored
 * generated snapshot (the bundled fixture holds a single published project).
 */
export function exploreTownSnapshot(): ContentSnapshot {
  const base = snapshotFixture.project[0]!;
  const project = STARTED.map((started_on, i) => ({
    ...base,
    id: `proj-town-${i}`,
    slug: `town-${i}`,
    title: `Town ${i}`,
    started_on,
    sort: i + 1,
  }));
  const explore_map_pins = project.map((p, i) => ({ project_id: p.id, ...explorePinUvFromIndex(i), zone_id: null }));
  return buildSnapshot({ ...snapshotFixture, project, explore_map_pins }, 'en');
}
