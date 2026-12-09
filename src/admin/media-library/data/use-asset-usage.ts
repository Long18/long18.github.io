import { useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';
import type { MediaUsage } from './media-types';

export type UsageLine = { key: string; label: string; field: string; href: string | null };

/** Where one asset is used, with a readable name and an admin link for each place. */
export function useAssetUsage(assetId: string | null): UsageLine[] | null {
  const client = supabaseClient;
  const [result, setResult] = useState<{ assetId: string; lines: UsageLine[] } | null>(null);

  useEffect(() => {
    if (!client || !assetId) return;
    let cancelled = false;
    void (async () => {
      const { data } = await client.from('media_usage').select('*').eq('asset_id', assetId);
      const usage = (data ?? []) as MediaUsage[];
      const projectIds = [...new Set(usage.filter((u) => u.entity_type === 'project').map((u) => u.entity_id))];
      const { data: projects } = projectIds.length
        ? await client.from('project').select('id, title').in('id', projectIds)
        : { data: [] as { id: string; title: string }[] };
      if (cancelled) return;
      const title = new Map((projects ?? []).map((p) => [p.id, p.title]));
      setResult({
        assetId,
        lines: usage.map((u) => ({
          key: `${u.entity_type}:${u.row_id}:${u.field}`,
          label: u.entity_type === 'project' ? (title.get(u.entity_id) ?? u.entity_id) : u.entity_id,
          field: u.entity_type === 'project' ? u.field : `${u.entity_type} · ${u.field}`,
          href:
            u.entity_type === 'project'
              ? `/admin/projects/${u.entity_id}`
              : u.entity_type === 'profile'
                ? '/admin/about'
                : u.entity_type === 'explore_map'
                  ? '/admin/story?tab=map'
                  : null,
        })),
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [assetId, client]);

  return result && result.assetId === assetId ? result.lines : null;
}
