import type { z } from 'zod';

import { projectBlockArrangementSchema } from '../../content/schema/project-block';

export type GalleryArrangement = z.infer<typeof projectBlockArrangementSchema>;

// The public page never shows a sideways strip, so `carousel` is not offered.
const ALL: GalleryArrangement[] = ['collage', 'row', 'columns'];

const RANGES: Record<GalleryArrangement, { min: number; max: number }> = {
  collage: { min: 2, max: 3 },
  row: { min: 3, max: 4 },
  columns: { min: 4, max: 6 },
  carousel: { min: Number.POSITIVE_INFINITY, max: 0 },
};

export function galleryArrangementsForCount(count: number): {
  offered: GalleryArrangement[];
  preselected: GalleryArrangement;
} {
  if (count < 2) {
    return { offered: [], preselected: 'collage' };
  }
  const offered = ALL.filter((a) => count >= RANGES[a].min && count <= RANGES[a].max);
  // More than six images: the page splits them into collage, row and columns.
  let preselected: GalleryArrangement = 'columns';
  if (count === 2) preselected = 'collage';
  else if (count === 3) preselected = 'collage';
  else if (count === 4) preselected = 'row';
  else if (count <= 6) preselected = 'columns';
  return { offered, preselected };
}

export function arrangementFitsCount(arrangement: GalleryArrangement, count: number): boolean {
  const range = RANGES[arrangement];
  return count >= range.min && count <= range.max;
}

export function reconcileGalleryArrangement(
  count: number,
  current: GalleryArrangement | null,
): { arrangement: GalleryArrangement; switched: boolean } {
  const { preselected } = galleryArrangementsForCount(count);
  if (!current || !arrangementFitsCount(current, count)) {
    return { arrangement: preselected, switched: Boolean(current && current !== preselected) };
  }
  return { arrangement: current, switched: false };
}