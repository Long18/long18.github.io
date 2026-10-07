import { useEffect, useState } from 'react';

import type { SupabaseClient } from '@supabase/supabase-js';

import { previousWindow, rangeWindow, type PeriodDays, toIso } from './visitors-ranges';
import { buildMetricCards } from './visitors-metrics';
import { buildActivityRows, parseInsightsSessions } from './visitors-sessions';
import { dailyVisits, topProjectOpens, weeklySignups } from './visitors-series';
import { visitorsText } from './visitors-text';

export type VisitorsData = {
  metrics: ReturnType<typeof buildMetricCards>;
  visits: number[];
  signups: number[];
  topProjects: { key: string; value: number }[];
  activity: ReturnType<typeof buildActivityRows>;
};

export function useVisitorsData(client: SupabaseClient | null) {
  const [data, setData] = useState<VisitorsData | null>(null);
  const [error, setError] = useState(!client);
  const [period, setPeriod] = useState<PeriodDays>(30);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;

    const load = async () => {
      const now = new Date();
      const fetchDays = Math.max(period, 14);
      const chartFrom = rangeWindow(fetchDays, now).from;
      const chartTo = rangeWindow(fetchDays, now).to;
      const [sessionsRpc, sessionRows, eventRows, profiles, xpRows, projects] = await Promise.all([
        client.rpc('owner_insights_sessions', { p_limit: 80 }),
        client
          .from('user_tracking_sessions')
          .select('started_at, visitor_id')
          .gte('started_at', toIso(chartFrom))
          .lt('started_at', toIso(chartTo)),
        client
          .from('user_tracking_events')
          .select('event_name, occurred_at, page_path')
          .gte('occurred_at', toIso(chartFrom))
          .lt('occurred_at', toIso(chartTo)),
        client.from('visitor_profile').select('user_id, display_name, last_seen_at'),
        client.from('xp_award').select('xp, awarded_at'),
        client.from('project').select('slug, title'),
      ]);

      if (cancelled) return;
      if (
        sessionsRpc.error ||
        sessionRows.error ||
        eventRows.error ||
        profiles.error ||
        xpRows.error ||
        projects.error
      ) {
        setError(true);
        return;
      }

      const sessions = parseInsightsSessions(sessionsRpc.data);
      const nameMap = new Map<string, string>();
      let profileCount = 0;
      let profilesSeenCurrent = 0;
      let profilesSeenPrevious = 0;
      const current7 = rangeWindow(7, now);
      const previous7 = previousWindow(7, now);
      for (const row of profiles.data ?? []) {
        profileCount += 1;
        if (row.display_name) nameMap.set(row.user_id, row.display_name);
        const seen = Date.parse(row.last_seen_at);
        if (seen >= current7.from.getTime() && seen < current7.to.getTime()) profilesSeenCurrent += 1;
        if (seen >= previous7.from.getTime() && seen < previous7.to.getTime()) profilesSeenPrevious += 1;
      }

      const slugTitles = new Map<string, string>();
      for (const p of projects.data ?? []) {
        const raw = p.title as { en?: string } | string | null;
        const title =
          raw && typeof raw === 'object' ? (raw.en?.trim() || p.slug) : String(p.slug);
        slugTitles.set(p.slug, title);
      }

      const metrics = buildMetricCards({
        sessions: sessionRows.data ?? [],
        events: eventRows.data ?? [],
        profileCount,
        profilesSeenCurrent,
        profilesSeenPrevious,
        xpRows: xpRows.data ?? [],
        labels: {
          visitors7d: visitorsText.visitors7d,
          projectsOpened7d: visitorsText.projectsOpened7d,
          signedIn: visitorsText.signedIn,
          xpAwarded7d: visitorsText.xpAwarded7d,
        },
        now,
      });

      setError(false);
      setData({
        metrics,
        visits: dailyVisits(sessionRows.data ?? [], period, now),
        signups: weeklySignups(eventRows.data ?? [], period, now),
        topProjects: topProjectOpens(eventRows.data ?? [], slugTitles),
        activity: buildActivityRows(sessions, nameMap, visitorsText.anonymous),
      });
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [client, period]);

  return { data, error, period, setPeriod, loading: !data && !error };
}