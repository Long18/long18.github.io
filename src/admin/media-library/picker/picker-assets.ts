import { kindFromMime } from '../../media/media-kind';
import type { MediaAsset } from '../data/media-types';
import type { MediaIndex } from '../explorer/media-index';

/** What a field takes: images only (avatar), or images and videos (project media). */
export type PickerAccept = 'image' | 'media';
export type PickerType = 'all' | 'image' | 'video';

export function accepts(accept: PickerAccept, mime: string | null): boolean {
  if (!mime) return false;
  return accept === 'image' ? mime.startsWith('image/') : kindFromMime(mime) !== null;
}

const byName = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

/** Files the picker shows: a folder's files, a search over every folder, or the 30 most recent. */
export function pickerAssets(
  index: MediaIndex,
  view: { folderId: string | null; query: string; type: PickerType; accept: PickerAccept; recent: boolean },
): MediaAsset[] {
  const fits = (a: MediaAsset) =>
    accepts(view.accept, a.mime_type) && (view.type === 'all' || Boolean(a.mime_type?.startsWith(`${view.type}/`)));
  const all = () => [...index.childAssets.values()].flat().filter(fits);
  if (view.recent) return all().sort((a, b) => b.updated_at.localeCompare(a.updated_at)).slice(0, 30);
  const query = view.query.trim().toLowerCase();
  const list = query
    ? all().filter((a) => a.name.toLowerCase().includes(query))
    : (index.childAssets.get(view.folderId) ?? []).filter(fits);
  return [...list].sort((a, b) => byName.compare(a.name, b.name));
}
