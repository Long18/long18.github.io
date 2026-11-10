import { coverAssetPathForDevice } from '../../content/cover-platform';
import type { ResolvedProject } from '../../content/snapshot/snapshot-types';
import type { CardItem } from './card-item';

/** The picture a card shows: a still, or a clip's poster. An embed has no picture of its own. */
function coverOf(project: ResolvedProject): CardItem['cover'] {
  const media = project.cover ?? project.hero;
  if (!media) return null;
  const moving = media.kind === 'video' || media.kind === 'animation';
  const src = moving ? media.poster_path : media.kind === 'image' ? coverAssetPathForDevice(media.asset_path) : null;
  if (!src) return null;
  // Only a still can fold: its shape is the picture's shape.
  const still = media.kind === 'image';
  return { src, width: still ? media.width : null, height: still ? media.height : null, alt: media.alt };
}

/** One project as a card. The page supplies what depends on it: link, category, year and role text. */
export function cardFromProject(
  project: ResolvedProject,
  page: Pick<CardItem, 'href' | 'category' | 'categorySlug' | 'year' | 'role'>,
): CardItem {
  return {
    id: project.id,
    slug: project.slug,
    title: project.title,
    engine: project.engine,
    headline: project.headline,
    highlights: project.highlights.map((highlight) => highlight.title),
    cover: coverOf(project),
    ...page,
  };
}
