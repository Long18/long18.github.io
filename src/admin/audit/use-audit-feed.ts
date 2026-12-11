import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { fetchVisitorIdentities, identityName } from '../insights/visitor-identities';
import { AUDIT_PAGE, auditPage, type AuditFilters } from './audit-data';
import type { AuditEntry } from './audit-logic';

export type AuditFeed = { key: string; rows: AuditEntry[]; names: Map<string, string>; more: boolean; error: boolean };

/** One page after `before`, with names for every account the new rows mention (D71 identities). */
async function loadPage(client: SupabaseClient, filters: AuditFilters, key: string, before: AuditFeed | null): Promise<AuditFeed> {
  const { data, error } = await auditPage(client, filters, before?.rows.length ?? 0);
  const rows = data ?? [];
  const names = new Map(before?.names);
  const ids = rows.flatMap((e) => [e.actor_id, e.subject_id]).filter((id): id is string => Boolean(id) && !names.has(id!));
  for (const [id, who] of await fetchVisitorIdentities(ids)) {
    const name = identityName(who);
    if (name) names.set(id, name);
  }
  return { key, rows: [...(before?.rows ?? []), ...rows], names, more: rows.length === AUDIT_PAGE, error: Boolean(error) };
}

/** The feed for the filters, newest first; `reload` reads it again after a revert or a delete. */
export function useAuditFeed(client: SupabaseClient, filters: AuditFilters) {
  const [feed, setFeed] = useState<AuditFeed | null>(null);
  const [round, setRound] = useState(0);
  const key = `${JSON.stringify(filters)}#${round}`;
  const current = feed?.key === key ? feed : null;

  useEffect(() => {
    let live = true;
    void loadPage(client, JSON.parse(key.slice(0, key.lastIndexOf('#'))) as AuditFilters, key, null).then((next) => {
      if (live) setFeed(next);
    });
    return () => {
      live = false;
    };
  }, [client, key]);

  const loadMore = () => {
    if (current) void loadPage(client, filters, key, current).then(setFeed);
  };
  return { current, loadMore, reload: () => setRound((r) => r + 1) };
}
