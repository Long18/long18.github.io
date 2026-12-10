import { useCallback, useEffect, useMemo, useState } from 'react';

import { fetchAllRows } from '../../kit/fetch-all-rows';
import { supabaseClient } from '../../supabase-client';
import { buildMediaIndex, type MediaIndex } from '../explorer/media-index';
import { trashRows, type TrashRow } from '../explorer/media-targets';
import type { MediaAsset, MediaFolder } from './media-types';

// The embed is one row at runtime; the generated types call it a list.
type AssetTag = { asset_id: string; media_tags: { name: string } | { name: string }[] | null };
type Loaded = { folders: MediaFolder[]; assets: MediaAsset[]; usage: { asset_id: string }[]; tags: AssetTag[]; at: string };

/**
 * The whole library in one read: folders and files (live and in the trash), usage counts and tags.
 * shortcut: loads every row (about 500 today); switch to per-folder reads past a few thousand files.
 */
export function useMediaLibrary() {
  const client = supabaseClient;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);
  const refresh = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void (async () => {
      const [folders, assets, usage, tags] = await Promise.all([
        fetchAllRows<MediaFolder>((a, b) =>
          client.from('media_folders').select('*').order('id').range(a, b),
        ),
        fetchAllRows<MediaAsset>((a, b) =>
          client.from('media_assets').select('*').eq('status', 'ready').order('id').range(a, b),
        ),
        fetchAllRows<{ asset_id: string }>((a, b) =>
          client.from('media_usage').select('asset_id').order('asset_id').range(a, b),
        ),
        fetchAllRows<AssetTag>((a, b) =>
          client.from('media_asset_tags').select('asset_id, media_tags(name)').order('asset_id').range(a, b),
        ),
      ]);
      if (cancelled) return;
      if (folders.error || assets.error || usage.error || tags.error) {
        setError(true);
        return;
      }
      setError(false);
      setLoaded({ folders: folders.data, assets: assets.data, usage: usage.data, tags: tags.data, at: new Date().toISOString() });
    })();
    return () => {
      cancelled = true;
    };
  }, [client, tick]);

  const library = useMemo(() => {
    if (!loaded) return null;
    const index: MediaIndex = buildMediaIndex(
      loaded.folders,
      loaded.assets,
      loaded.usage,
      loaded.tags.flatMap((t) => [t.media_tags ?? []].flat().map((tag) => ({ asset_id: t.asset_id, name: tag.name }))),
    );
    const trash: TrashRow[] = trashRows(index, loaded.folders, loaded.assets, Date.parse(loaded.at));
    return { index, trash };
  }, [loaded]);

  return { client, index: library?.index ?? null, trash: library?.trash ?? [], error, refresh };
}
