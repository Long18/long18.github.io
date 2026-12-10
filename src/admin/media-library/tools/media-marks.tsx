import { Star } from 'runeicons-react';

import type { MediaRow } from '../explorer/media-index';
import { toolsText as t } from './tools-text';

/** The star and the tags beside an item's name. */
export function MediaMarks({ row, tags }: { row: MediaRow; tags: string[] }) {
  if (!row.item.starred_at && !tags.length) return null;
  return (
    <span className="mlib-marks">
      {row.item.starred_at ? (
        <span className="mlib-marks__star" title={t.places.starred}>
          <Star size={12} aria-hidden />
          <span className="sr-only">{t.places.starred}</span>
        </span>
      ) : null}
      {tags.map((tag) => (
        <span key={tag} className="mlib-marks__tag">
          {tag}
        </span>
      ))}
    </span>
  );
}
