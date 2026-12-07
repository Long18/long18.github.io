import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';

import { ListDetailLayout } from '../../kit/list-detail-layout';
import { supabaseClient } from '../../supabase-client';

import { JourneysDetailView } from './journeys-detail-view';
import { JourneysListView } from './journeys-list-view';
import {
  aggregatePageCounts,
  filterByVisitor,
  parseSessionRows,
  visitorLabel,
  type JourneySessionRow,
} from './journeys-logic';
import { journeysText as t } from './journeys-text';

export function JourneysTab() {
  const client = supabaseClient;
  const [searchParams] = useSearchParams();
  const visitorFilter = searchParams.get('visitor');

  const [rows, setRows] = useState<JourneySessionRow[] | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const refresh = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void (async () => {
      const { data: raw, error: rpcError } = await client.rpc('owner_insights_sessions', { p_limit: 200 });
      if (cancelled) return;
      if (rpcError) {
        setError(true);
        return;
      }
      const sessions = parseSessionRows(raw);
      const userIds = [...new Set(sessions.map((s) => s.user_id).filter((id): id is string => Boolean(id)))];
      const names = new Map<string, string>();
      if (userIds.length > 0) {
        const { data: profiles } = await client
          .from('visitor_profile')
          .select('user_id, display_name')
          .in('user_id', userIds);
        for (const row of profiles ?? []) {
          if (row.user_id && row.display_name) names.set(row.user_id, row.display_name);
        }
      }
      const sessionIds = sessions.map((s) => s.id);
      const pageCounts = new Map<string, number>();
      if (sessionIds.length > 0) {
        const { data: paths } = await client
          .from('user_tracking_events')
          .select('session_id, page_path')
          .in('session_id', sessionIds);
        for (const [id, count] of aggregatePageCounts(paths ?? [])) pageCounts.set(id, count);
      }
      const merged: JourneySessionRow[] = sessions.map((s) => ({
        ...s,
        visitorName: s.user_id
          ? visitorLabel(names.get(s.user_id), s.user_id)
          : t.anonymousVisitor,
        pages: pageCounts.get(s.id) ?? 1,
      }));
      setError(false);
      setRows(merged);
      const filtered = filterByVisitor(merged, visitorFilter);
      if (visitorFilter && filtered.length === 1) setSelectedId(filtered[0].id);
    })();
    return () => {
      cancelled = true;
    };
  }, [client, tick, visitorFilter]);

  const displayRows = useMemo(() => filterByVisitor(rows ?? [], visitorFilter), [rows, visitorFilter]);

  const selected = displayRows.find((row) => row.id === selectedId) ?? null;
  const loading = rows === null && !error;

  const onDeleted = () => {
    setSelectedId(null);
    refresh();
  };

  if (loading) {
    return (
      <section role="tabpanel">
        <p className="muted">{t.loading}</p>
      </section>
    );
  }

  return (
    <section role="tabpanel">
      {error ? (
        <p className="muted" role="alert">
          {t.error}
        </p>
      ) : null}
      {!error ? (
        <ListDetailLayout
          detailTitle={selected ? selected.visitorName : t.detailTitle}
          list={
            <JourneysListView
              rows={displayRows}
              selectedId={selectedId}
              onSelect={setSelectedId}
              narrowedByFilter={Boolean(visitorFilter)}
            />
          }
          detail={
            selected ? (
              <JourneysDetailView
                key={selected.id}
                session={selected}
                onIgnoredChange={(ignored) => {
                  setRows((prev) => (prev ?? []).map((row) => (row.id === selected.id ? { ...row, ignored } : row)));
                }}
                onDeleted={onDeleted}
              />
            ) : null
          }
          onCloseDetail={() => setSelectedId(null)}
        />
      ) : null}
    </section>
  );
}