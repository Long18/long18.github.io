import type { MediaShare } from '../data/media-share-rpc';
import type { TrashRow } from '../explorer/media-targets';

export type MediaNotice = { key: 'shares' | 'trash' | 'storage'; count: number; place: 'shares' | 'trash' | 'health' };

const SOON = 3 * 86_400_000;

/** What needs the owner soon: links about to expire, Trash about to be purged, storage over 80% of the quota. */
export function mediaNotices(shares: MediaShare[], trash: TrashRow[], usedBytes: number, quotaBytes: number, now: number): MediaNotice[] {
  const expiring = shares.filter((s) => {
    const at = s.expires_at ? Date.parse(s.expires_at) : NaN;
    return at > now && at - now <= SOON;
  }).length;
  const purging = trash.filter((r) => r.daysLeft <= 3).length;
  const pct = Math.round((usedBytes / quotaBytes) * 100);
  return [
    ...(expiring ? [{ key: 'shares' as const, count: expiring, place: 'shares' as const }] : []),
    ...(purging ? [{ key: 'trash' as const, count: purging, place: 'trash' as const }] : []),
    ...(pct >= 80 ? [{ key: 'storage' as const, count: pct, place: 'health' as const }] : []),
  ];
}
