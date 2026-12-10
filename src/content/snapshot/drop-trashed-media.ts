import type { RawContentRows } from './snapshot-types';

type Row = Record<string, unknown>;

/** Object key of a stored media reference, as public.media_key reads it; null for site paths and blanks. */
export function mediaKey(ref: unknown): string | null {
  if (typeof ref !== 'string' || !ref.trim()) return null;
  if (/^https?:\/\//.test(ref)) {
    const match = /\/storage\/v1\/object\/public\/media\/(.*)$/.exec(ref);
    return match?.[1].split('?')[0] || null;
  }
  if (ref.startsWith('/')) return null;
  return ref.split('?')[0];
}

/** Blank the named fields that point at a trashed object. */
function clearFields(rows: unknown[], fields: string[], trashed: ReadonlySet<string>): unknown[] {
  return rows.map((row) => {
    const r = row as Row;
    const hit = fields.filter((f) => trashed.has(mediaKey(r[f]) ?? ''));
    return hit.length ? { ...r, ...Object.fromEntries(hit.map((f) => [f, null])) } : row;
  });
}

/**
 * Media in the Media Library's trash leaves the snapshot (D75): its project_media rows go, and single-file fields
 * (poster, avatar, resume, icon, map model) fall back to null, so the site shows its own empty state.
 */
export function dropTrashedMedia(rows: RawContentRows, trashed: ReadonlySet<string>): RawContentRows {
  if (!trashed.size) return rows;
  const media = rows.project_media.filter((row) => !trashed.has(mediaKey((row as Row).path) ?? ''));
  return {
    ...rows,
    project_media: clearFields(media, ['poster_path'], trashed),
    profile: clearFields(rows.profile, ['avatar_path', 'resume_path'], trashed),
    skill: clearFields(rows.skill, ['icon_path'], trashed),
    explore_map: clearFields(rows.explore_map, ['model_path'], trashed),
  };
}

type KeysPage = PromiseLike<{ data: unknown; error: { code?: string; message: string } | null }>;
const PAGE = 1000; // PostgREST max_rows: a longer answer is cut without an error

/** Every trashed key, read page by page; empty when the function is not deployed yet (PGRST202). */
export async function readTrashedKeys(page: (from: number, to: number) => KeysPage): Promise<Set<string>> {
  const keys = new Set<string>();
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error?.code === 'PGRST202') return keys;
    if (error) throw new Error(`Failed to fetch media_trashed_keys: ${error.message}`);
    const rows = (data as string[] | null) ?? [];
    for (const key of rows) keys.add(key);
    if (rows.length < PAGE) return keys;
  }
}
