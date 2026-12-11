import type { SupabaseClient } from '@supabase/supabase-js';

import { fetchAllRows } from '../kit/fetch-all-rows';
import type { AuditEntry } from './audit-logic';

export type AuditFilters = { who: string; table: string; operation: string; from: string; to: string; search: string };

export const NO_FILTERS: AuditFilters = { who: '', table: '', operation: '', from: '', to: '', search: '' };

export const AUDIT_PAGE = 100;

/** The tables `audit_row` triggers on (migration 20261211140000), for the table filter. */
export const AUDIT_TABLES = [
  'profile', 'experience', 'education', 'skill', 'category', 'project', 'project_section', 'project_block',
  'project_media', 'stage_content', 'site_text', 'explore_map', 'explore_map_pins', 'xp_rule', 'xp_level',
  'game_setting', 'visitor_profile', 'xp_award', 'user_tracking_ignored_users', 'owner', 'audit_log', 'tracking',
];

/** Newest first; `to` is a whole day, so it reads up to the next midnight (UTC), as in Media Activity. */
function query(client: SupabaseClient, f: AuditFilters) {
  let q = client.from('audit_feed').select('*');
  if (f.who) q = q.eq('actor_role', f.who);
  if (f.table === 'media') q = q.eq('source', 'media');
  else if (f.table) q = q.eq('source', 'data').eq('table_name', f.table);
  if (f.operation) q = q.eq('operation', f.operation);
  if (f.from) q = q.gte('created_at', `${f.from}T00:00:00Z`);
  if (f.to) q = q.lt('created_at', new Date(Date.parse(`${f.to}T00:00:00Z`) + 86_400_000).toISOString());
  if (f.search.trim()) q = q.ilike('record', `%${f.search.trim().replace(/[%_\\]/g, '\\$&')}%`);
  return q.order('created_at', { ascending: false }).order('id', { ascending: false });
}

export const auditPage = (client: SupabaseClient, f: AuditFilters, from: number) =>
  query(client, f).range(from, from + AUDIT_PAGE - 1).returns<AuditEntry[]>();

export const allAudit = (client: SupabaseClient, f: AuditFilters) =>
  fetchAllRows<AuditEntry>((a, b) => query(client, f).range(a, b).returns<AuditEntry[]>());

export const revertEntry = (client: SupabaseClient, id: number) => client.rpc('owner_audit_revert', { p_id: id });

/** Deletes the given entries from both logs, or every entry older than `before` ('all': every entry). */
export function deleteEntries(client: SupabaseClient, entries: AuditEntry[], before: Date | 'all' | null = null) {
  const ids = (source: AuditEntry['source']) => entries.filter((e) => e.source === source).map((e) => e.id);
  return client.rpc('owner_audit_delete', {
    p_data_ids: ids('data'),
    p_media_ids: ids('media'),
    p_before: before === 'all' ? 'infinity' : (before?.toISOString() ?? null),
  });
}
