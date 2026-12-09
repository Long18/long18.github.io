import { useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';
import { describeUsage, type UsageLine } from './describe-usage';
import type { MediaUsage } from './media-types';

/** Where one asset is used, with a readable name and an admin link for each place. */
export function useAssetUsage(assetId: string | null): UsageLine[] | null {
  const client = supabaseClient;
  const [result, setResult] = useState<{ assetId: string; lines: UsageLine[] } | null>(null);

  useEffect(() => {
    if (!client || !assetId) return;
    let cancelled = false;
    void (async () => {
      const { data } = await client.from('media_usage').select('*').eq('asset_id', assetId);
      const lines = await describeUsage(client, (data ?? []) as MediaUsage[]);
      if (!cancelled) setResult({ assetId, lines });
    })();
    return () => {
      cancelled = true;
    };
  }, [assetId, client]);

  return result && result.assetId === assetId ? result.lines : null;
}
