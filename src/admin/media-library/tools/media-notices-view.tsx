import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { listShares, type MediaShare } from '../data/media-share-rpc';
import { STORAGE_QUOTA_BYTES } from '../health/media-health';
import type { MediaIndex } from '../explorer/media-index';
import type { TrashRow } from '../explorer/media-targets';
import type { MediaPlace } from '../explorer/use-explorer';
import { mediaNotices } from './media-notices';
import { toolsText } from './tools-text';

const t = toolsText.notices;

type MediaNoticesViewProps = {
  client: SupabaseClient;
  index: MediaIndex;
  trash: TrashRow[];
  onOpenPlace: (place: Exclude<MediaPlace, null>) => void;
};

/** Notices worked out on load, each with a way to the place that deals with it. */
export function MediaNoticesView({ client, index, trash, onOpenPlace }: MediaNoticesViewProps) {
  const [shares, setShares] = useState<MediaShare[]>([]);
  const [now] = useState(Date.now);
  useEffect(() => {
    let live = true;
    listShares(client).then((rows) => {
      if (live) setShares(rows);
    }, () => {});
    return () => {
      live = false;
    };
  }, [client]);
  // shortcut: counts current files and the Trash, not older versions; Health has the exact figure.
  const used =
    [...index.childAssets.values()].flat().reduce((n, a) => n + (a.size_bytes ?? 0), 0) + trash.reduce((n, r) => n + r.size, 0);
  const notices = mediaNotices(shares, trash, used, STORAGE_QUOTA_BYTES, now);
  if (!notices.length) return null;
  return (
    <ul className="mlib-notices" aria-label={t.label}>
      {notices.map((n) => (
        <li key={n.key} className="note">
          <span>{n.key === 'shares' ? t.shares(n.count) : n.key === 'trash' ? t.trash(n.count) : t.storage(n.count)}</span>
          <button type="button" className="btn btn--sm" onClick={() => onOpenPlace(n.place)}>
            {t.open}
          </button>
        </li>
      ))}
    </ul>
  );
}
