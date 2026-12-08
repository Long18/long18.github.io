import { useCallback, useEffect, useState } from 'react';

import { fetchAllRows } from '../../kit/fetch-all-rows';
import { supabaseClient } from '../../supabase-client';
import { pathSummary } from './journeys-filter-logic';
import { aggregatePageCounts, parseSessionRows, visitorLabel, type JourneySessionRow } from './journeys-logic';
import { journeysText as t } from './journeys-text';

type EventRow = { session_id: string; page_path: string; occurred_at: string };

/** The latest sessions with the visitor's name, the pages they went through and where they were. */
export function useJourneySessions() {
  const client = supabaseClient;
  const [rows, setRows] = useState<JourneySessionRow[] | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);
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
      const ids = sessions.map((s) => s.id);
      const userIds = [...new Set(sessions.map((s) => s.user_id).filter((id): id is string => Boolean(id)))];
      const [profiles, events, places] = await Promise.all([
        userIds.length
          ? client.from('visitor_profile').select('user_id, display_name').in('user_id', userIds)
          : Promise.resolve({ data: [] as { user_id: string; display_name: string | null }[] }),
        ids.length
          ? fetchAllRows<EventRow>((a, b) =>
              client
                .from('user_tracking_events')
                .select('session_id, page_path, occurred_at')
                .in('session_id', ids)
                .order('occurred_at')
                .order('id')
                .range(a, b),
            )
          : Promise.resolve({ data: [] as EventRow[] }),
        ids.length
          ? client.from('user_tracking_sessions').select('id, country, city').in('id', ids)
          : Promise.resolve({ data: [] as { id: string; country: string | null; city: string | null }[] }),
      ]);
      if (cancelled) return;

      const names = new Map((profiles.data ?? []).map((p) => [p.user_id, p.display_name ?? undefined]));
      const bySession = new Map<string, EventRow[]>();
      for (const e of events.data ?? []) {
        const list = bySession.get(e.session_id);
        if (list) list.push(e);
        else bySession.set(e.session_id, [e]);
      }
      const pageCounts = aggregatePageCounts(events.data ?? []);
      const placeOf = new Map((places.data ?? []).map((p) => [p.id, p]));

      setError(false);
      setRows(
        sessions.map((s) => {
          const own = bySession.get(s.id) ?? [];
          return {
            ...s,
            visitorName: s.user_id ? visitorLabel(names.get(s.user_id), s.user_id) : t.anonymousVisitor,
            pages: pageCounts.get(s.id) ?? 1,
            path: own.length ? pathSummary(own) : { pages: [s.landing_path], more: 0 },
            visited: [...new Set(own.map((e) => e.page_path))],
            country: placeOf.get(s.id)?.country ?? null,
            city: placeOf.get(s.id)?.city ?? null,
          };
        }),
      );
    })();
    return () => {
      cancelled = true;
    };
  }, [client, tick]);

  return { rows, error, refresh, setRows };
}
