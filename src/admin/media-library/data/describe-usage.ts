import type { SupabaseClient } from '@supabase/supabase-js';

import type { MediaUsage } from './media-types';

export type UsageLine = { key: string; label: string; field: string; href: string | null };

const HREF: Partial<Record<MediaUsage['entity_type'], string>> = {
  profile: '/admin/about',
  explore_map: '/admin/story?tab=map',
};

/** Usage rows as readable places: project titles with links to their admin page. */
export async function describeUsage(client: SupabaseClient, usage: MediaUsage[]): Promise<UsageLine[]> {
  const projectIds = [...new Set(usage.filter((u) => u.entity_type === 'project').map((u) => u.entity_id))];
  const { data: projects } = projectIds.length
    ? await client.from('project').select('id, title').in('id', projectIds)
    : { data: [] as { id: string; title: string }[] };
  const title = new Map((projects ?? []).map((p: { id: string; title: string }) => [p.id, p.title]));
  return usage.map((u) => {
    const isProject = u.entity_type === 'project';
    return {
      key: `${u.asset_id}:${u.entity_type}:${u.row_id}:${u.field}`,
      label: isProject ? (title.get(u.entity_id) ?? u.entity_id) : u.entity_id,
      field: isProject ? u.field : `${u.entity_type} · ${u.field}`,
      href: isProject ? `/admin/projects/${u.entity_id}` : (HREF[u.entity_type] ?? null),
    };
  });
}
