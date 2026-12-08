import { useEffect, useState } from 'react';

import type { SupabaseClient } from '@supabase/supabase-js';

import { dayWindow, previousDayWindow } from '../../insights/insights-helpers';
import { fetchVisitorIdentities } from '../../insights/visitor-identities';
import { fetchAllRows } from '../../kit/fetch-all-rows';
import { type PeriodDays, toIso } from './visitors-ranges';
import { buildMetricCards } from './visitors-metrics';
import { buildActivityRows, parseInsightsSessions } from './visitors-sessions';
import { dailyVisits, topProjectOpens, weeklySignups } from './visitors-series';
import { visitorsText } from './visitors-text';

export type VisitorsData = {
  metrics: ReturnType<typeof buildMetricCards>;
  visits: number[];
  signups: number[];
  topProjects: { key: string; value: number }[];
  /** Every project open in the period, not only the projects listed. */
  projectOpens: number;
  activity: ReturnType<typeof buildActivityRows>;
  /** First day of the period, for the chart's axis. */
  from: Date;
  /** The period these numbers count; labels read it, not the control, while a new period loads. */
  period: PeriodDays;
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
      // Two periods: the chosen one and the one before it, for the cards' change.
      const current = dayWindow(period, now);
      const from = toIso(previousDayWindow(period, now).from);
      const to = toIso(now);
      const [sessionsRpc, sessionRows, eventRows, profiles, xpRows, projects] = await Promise.all([
        client.rpc('owner_insights_sessions', { p_limit: 80 }),
        fetchAllRows<{ started_at: string; visitor_id: string; user_id: string | null }>((a, b) =>
          client
            .from('user_tracking_sessions')
            .select('started_at, visitor_id, user_id')
            .gte('started_at', from)
            .lt('started_at', to)
            .order('started_at')
            .order('id')
            .range(a, b),
        ),
        fetchAllRows<{ event_name: string; occurred_at: string; page_path: string }>((a, b) =>
          client
            .from('user_tracking_events')
            .select('event_name, occurred_at, page_path')
            .in('event_name', ['project_opened', 'auth_signin_success'])
            .gte('occurred_at', from)
            .lt('occurred_at', to)
            .order('occurred_at')
            .order('id')
            .range(a, b),
        ),
        fetchAllRows<{ user_id: string; display_name: string | null }>((a, b) =>
          client.from('visitor_profile').select('user_id, display_name').order('user_id').range(a, b),
        ),
        fetchAllRows<{ xp: number; awarded_at: string }>((a, b) =>
          client
            .from('xp_award')
            .select('xp, awarded_at')
            .gte('awarded_at', from)
            .lt('awarded_at', to)
            .order('awarded_at')
            .order('id')
            .range(a, b),
        ),
        client.from('project').select('slug, title'),
      ]);

      if (cancelled) return;
      if (sessionsRpc.error || sessionRows.error || eventRows.error || profiles.error || xpRows.error || projects.error) {
        setError(true);
        return;
      }

      const sessions = parseInsightsSessions(sessionsRpc.data);
      const identities = await fetchVisitorIdentities(sessions.flatMap((s) => (s.user_id ? [s.user_id] : [])));
      if (cancelled) return;

      const nameMap = new Map<string, string>();
      for (const row of profiles.data ?? []) {
        if (row.display_name) nameMap.set(row.user_id, row.display_name);
      }

      const slugTitles = new Map<string, string>();
      for (const p of projects.data ?? []) {
        const raw = p.title as { en?: string } | string | null;
        const title = raw && typeof raw === 'object' ? raw.en?.trim() || p.slug : String(p.slug);
        slugTitles.set(p.slug, title);
      }

      const events = eventRows.data;
      const currentEvents = events.filter((e) => Date.parse(e.occurred_at) >= current.from.getTime());

      setError(false);
      setData({
        metrics: buildMetricCards({
          days: period,
          sessions: sessionRows.data,
          events,
          xpRows: xpRows.data,
          labels: {
            visitors: visitorsText.visitors,
            projectsOpened: visitorsText.projectsOpened,
            signedIn: visitorsText.signedIn,
            xpAwarded: visitorsText.xpAwarded,
          },
          now,
        }),
        visits: dailyVisits(sessionRows.data, period, now),
        signups: weeklySignups(events, period, now),
        topProjects: topProjectOpens(currentEvents, slugTitles),
        projectOpens: currentEvents.filter((e) => e.event_name === 'project_opened').length,
        activity: buildActivityRows(sessions, nameMap, visitorsText.anonymous, identities),
        from: current.from,
        period,
      });
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [client, period]);

  return { data, error, period, setPeriod, loading: !data && !error };
}