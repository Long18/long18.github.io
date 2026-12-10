import type { SupabaseClient } from '@supabase/supabase-js';

import { fetchAllRows } from '../../kit/fetch-all-rows';
import type { MediaIndex } from '../explorer/media-index';

export type ActivityRow = {
  id: number;
  action: string;
  target_type: string;
  target_id: string | null;
  metadata: Record<string, unknown>;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
};

export type ActivityFilters = { action: string; from: string; to: string };

export const ACTIVITY_PAGE = 100;

/** Newest first; `to` is a whole day, so it reads up to the next midnight (UTC). */
function query(client: SupabaseClient, f: ActivityFilters) {
  let q = client.from('media_audit_log').select('id, action, target_type, target_id, metadata, ip, user_agent, created_at');
  if (f.action) q = q.eq('action', f.action);
  if (f.from) q = q.gte('created_at', `${f.from}T00:00:00Z`);
  if (f.to) q = q.lt('created_at', new Date(Date.parse(`${f.to}T00:00:00Z`) + 86_400_000).toISOString());
  return q.order('created_at', { ascending: false }).order('id', { ascending: false });
}

export const activityPage = (client: SupabaseClient, f: ActivityFilters, from: number) =>
  query(client, f).range(from, from + ACTIVITY_PAGE - 1).returns<ActivityRow[]>();

export const allActivity = (client: SupabaseClient, f: ActivityFilters) =>
  fetchAllRows<ActivityRow>((a, b) => query(client, f).range(a, b).returns<ActivityRow[]>());

/** The item's name as the log recorded it, else as the library knows it now. */
export function activityItem(row: ActivityRow, index: MediaIndex): string {
  const m = row.metadata;
  const named = m.name ?? m.name_after ?? (row.action === 'rename' ? m.after : undefined);
  if (typeof named === 'string') return named;
  if (!row.target_id) return row.target_type;
  const asset = [...index.childAssets.values()].flat().find((a) => a.id === row.target_id);
  return index.folders.get(row.target_id)?.name ?? asset?.name ?? row.target_id;
}

/** Everything in metadata except the name, as `key: value` pairs. */
export const activityDetail = (row: ActivityRow) =>
  Object.entries(row.metadata)
    .filter(([k]) => k !== 'name' && k !== 'name_after')
    .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)
    .join(', ');

// A cell a spreadsheet would run as a formula (=, +, -, @) is quoted as text.
const cell = (value: string) => {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export function activityCsv(rows: ActivityRow[], index: MediaIndex): string {
  const head = ['when', 'action', 'type', 'item', 'item_id', 'detail', 'ip', 'user_agent'];
  const lines = rows.map((r) =>
    [r.created_at, r.action, r.target_type, activityItem(r, index), r.target_id ?? '', activityDetail(r), r.ip ?? '', r.user_agent ?? '']
      .map(cell)
      .join(','),
  );
  return [head.join(','), ...lines].join('\r\n') + '\r\n';
}
