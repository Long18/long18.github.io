import type { MediaShare } from '../data/media-share-rpc';
import type { MediaIndex } from '../explorer/media-index';

export type ExpiryChoice = 'never' | 'day' | 'week' | 'month';

const DAYS: Record<ExpiryChoice, number | null> = { never: null, day: 1, week: 7, month: 30 };

/** The expiry a choice in the Share dialog means, from `now`. */
export function expiryFrom(choice: ExpiryChoice, now: number): string | null {
  const days = DAYS[choice];
  return days === null ? null : new Date(now + days * 86_400_000).toISOString();
}

export const isExpired = (share: Pick<MediaShare, 'expires_at'>, now: number) =>
  share.expires_at !== null && Date.parse(share.expires_at) <= now;

/** What a link opens, by name; null when the file or folder is no longer live. */
export function shareTargetName(share: Pick<MediaShare, 'asset_id' | 'folder_id'>, index: MediaIndex): string | null {
  if (share.folder_id) return index.folders.get(share.folder_id)?.name ?? null;
  for (const list of index.childAssets.values()) {
    const found = list.find((a) => a.id === share.asset_id);
    if (found) return found.name;
  }
  return null;
}
