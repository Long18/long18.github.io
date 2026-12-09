import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { describeUsage, type UsageLine } from '../data/describe-usage';
import { brokenRefs, bucketSize, type BrokenRef } from '../data/media-rpc';

export type BrokenLine = UsageLine & { key: string; storageKey: string; reason: BrokenRef['reason'] };
export type HealthReport = { bucket: { objects: number; bytes: number }; broken: BrokenLine[] };

/** What only the database can tell: references with no file behind them, and the bucket's real size. */
export function useMediaHealth(client: SupabaseClient, tick: number) {
  const [state, setState] = useState<{ tick: number; report: HealthReport | null; failed: boolean } | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const [refs, bucket] = await Promise.all([brokenRefs(client), bucketSize(client)]);
        const lines = await describeUsage(
          client,
          refs.map((r) => ({ ...r, asset_id: r.storage_key, position: 0 })),
        );
        const broken = lines.map((line, i) => ({ ...line, storageKey: refs[i]!.storage_key, reason: refs[i]!.reason }));
        if (!cancelled) setState({ tick, report: { bucket, broken }, failed: false });
      } catch {
        if (!cancelled) setState({ tick, report: null, failed: true });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [client, tick]);

  const current = state?.tick === tick ? state : null;
  return { report: current?.report ?? null, failed: current?.failed ?? false, loading: !current };
}
