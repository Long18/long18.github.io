import { useCallback, useEffect, useMemo, useState } from 'react';

import { fetchAllRows } from '../../kit/fetch-all-rows';
import { supabaseClient } from '../../supabase-client';
import { buildMediaIndex, type MediaIndex } from '../explorer/media-index';
import type { MediaAsset, MediaFolder } from './media-types';

type Loaded = { folders: MediaFolder[]; assets: MediaAsset[]; usage: { asset_id: string }[] };

/**
 * The whole library in one read: live folders, files and usage counts.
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
      const [folders, assets, usage] = await Promise.all([
        fetchAllRows<MediaFolder>((a, b) =>
          client.from('media_folders').select('*').is('deleted_at', null).order('id').range(a, b),
        ),
        fetchAllRows<MediaAsset>((a, b) =>
          client.from('media_assets').select('*').is('deleted_at', null).eq('status', 'ready').order('id').range(a, b),
        ),
        fetchAllRows<{ asset_id: string }>((a, b) =>
          client.from('media_usage').select('asset_id').order('asset_id').range(a, b),
        ),
      ]);
      if (cancelled) return;
      if (folders.error || assets.error || usage.error) {
        setError(true);
        return;
      }
      setError(false);
      setLoaded({ folders: folders.data, assets: assets.data, usage: usage.data });
    })();
    return () => {
      cancelled = true;
    };
  }, [client, tick]);

  const index: MediaIndex | null = useMemo(
    () => (loaded ? buildMediaIndex(loaded.folders, loaded.assets, loaded.usage) : null),
    [loaded],
  );

  return { client, index, error, refresh };
}
