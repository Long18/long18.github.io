import { useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';
import type { MediaAsset, MediaUsage } from '../data/media-types';
import { groupProjectUsage, type ProjectMediaGroup } from './project-media-usage';

/** Library files one project uses, grouped by field. Reloads when `savedKey` changes (after a Save). */
export function useProjectMedia(projectId: string, savedKey: string): ProjectMediaGroup[] | null {
  const client = supabaseClient;
  const [result, setResult] = useState<{ key: string; groups: ProjectMediaGroup[] } | null>(null);
  const key = `${projectId}|${savedKey}`;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void (async () => {
      const { data: usage } = await client
        .from('media_usage')
        .select('*')
        .eq('entity_type', 'project')
        .eq('entity_id', projectId);
      const rows = (usage ?? []) as MediaUsage[];
      const ids = [...new Set(rows.map((u) => u.asset_id))];
      const { data: assets } = ids.length
        ? await client.from('media_assets').select('id, name, folder_id').in('id', ids).is('deleted_at', null)
        : { data: [] };
      if (!cancelled) setResult({ key, groups: groupProjectUsage(rows, (assets ?? []) as MediaAsset[]) });
    })();
    return () => {
      cancelled = true;
    };
  }, [client, key, projectId]);

  return result?.key === key ? result.groups : null;
}
