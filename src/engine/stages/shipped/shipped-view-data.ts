import { coverAssetPathForDevice } from '../../../content/cover-platform';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { loadSnapshot } from '../../../content/snapshot/load-snapshot';
import type { StageRef } from '../../../content/stage-copy';
import type { StagePalette } from '../stage-context';

export type ShippedViewData = {
  featuredRefs?: StageRef[];
};

const DEFAULT_PANE_COLORS = ['#3d4f6f', '#4a6b7c', '#5c4a7a'];

export function paneColorsFromShippedData(
  data: ShippedViewData | undefined,
  palette: StagePalette,
): string[] {
  if (!data?.featuredRefs?.length) return DEFAULT_PANE_COLORS;
  return data.featuredRefs.map((_, i) =>
    [palette.inkRaised, palette.signal, palette.accent][i] ?? palette.inkRaised,
  );
}

/**
 * Cover image path per featured ref, null when the project is unpublished or has no cover.
 * shortcut: reads the build-time snapshot here because stage-data passes only refs; move the
 * lookup into stageDataShipped when that file is in scope.
 */
export function featuredCoverUrls(
  data: ShippedViewData | undefined,
  snapshot: Pick<ContentSnapshot, 'projects'> = loadSnapshot('en'),
): (string | null)[] {
  const byId = new Map(snapshot.projects.map((project) => [project.id, project]));
  return (data?.featuredRefs ?? []).map((ref) => {
    const project = ref.ref_table === 'project' ? byId.get(ref.ref_id) : undefined;
    if (!project?.published) return null;
    return coverAssetPathForDevice((project.cover ?? project.hero)?.asset_path ?? null);
  });
}

/**
 * Cover path per pane source: the featured covers first, in card order (panes 0-2 are the
 * project panes), then every other published project with a cover, in snapshot order.
 * Pane i shows entry i % length, so covers repeat only after the list runs out.
 */
export function paneCoverUrls(
  data: ShippedViewData | undefined,
  snapshot: Pick<ContentSnapshot, 'projects'> = loadSnapshot('en'),
): (string | null)[] {
  const urls = featuredCoverUrls(data, snapshot);
  const seen = new Set(urls);
  for (const project of snapshot.projects) {
    const url = coverAssetPathForDevice((project.cover ?? project.hero)?.asset_path ?? null);
    if (!project.published || !url || seen.has(url)) continue;
    seen.add(url);
    urls.push(url);
  }
  return urls;
}
