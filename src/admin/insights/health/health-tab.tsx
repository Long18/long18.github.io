import { useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';

import { HealthHourChart } from './health-hour-chart';
import { namesSentFromAllowlist, parseHealthPayload, type HealthPayload } from './health-logic';
import { deltaOf } from '../board/board-logic';
import { RankCard } from '../board/rank-card';
import { StatCard } from '../board/stat-card';
import { formatMetricValue } from '../insights-helpers';
import { SkeletonRegion } from '../../../components/ui/skeleton-region';
import { SkeletonChart } from '../../kit/skeleton-chart';
import { SkeletonStats } from '../../kit/skeleton-stats';
import { HealthSilentView } from './health-silent-view';
import { healthText as t } from './health-text';

export function HealthTab() {
  const client = supabaseClient;
  const [data, setData] = useState<HealthPayload | null>(null);
  const [error, setError] = useState(!client);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    void client.rpc('owner_insights_health').then(({ data: raw, error: rpcError }) => {
      if (cancelled) return;
      if (rpcError) {
        setError(true);
        return;
      }
      const parsed = parseHealthPayload(raw);
      if (!parsed) {
        setError(true);
        return;
      }
      setError(false);
      setData(parsed);
    });
    return () => {
      cancelled = true;
    };
  }, [client]);

  const loading = !data && !error;

  if (loading) {
    return (
      <section role="tabpanel">
        <SkeletonRegion label={t.loading}>
          <SkeletonStats />
          <SkeletonChart />
        </SkeletonRegion>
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
      {data ? (
        <>
          <div className="stats" role="region" aria-label={t.statsAria}>
            <StatCard
              label={t.statEvents}
              value={formatMetricValue(data.totalCurrent)}
              hint={t.statEventsHint}
              delta={deltaOf(data.totalCurrent, data.totalPrevious)}
              trend={data.hours.map((h) => h.current)}
            />
            <StatCard
              label={t.statNames}
              value={formatMetricValue(namesSentFromAllowlist(data.allowlistCount, data.silent))}
              hint={t.statNamesHint(data.allowlistCount)}
            />
            <StatCard label={t.statSilent} value={formatMetricValue(data.silent.length)} hint={t.statSilentHint} />
          </div>
          <div className="board-row">
            <HealthHourChart hours={data.hours} />
            <RankCard title={t.topEvents} sub={t.topEventsSub} rows={data.topEvents} empty={t.emptyRank} total={data.totalCurrent} />
          </div>
          <HealthSilentView names={data.silent} />
        </>
      ) : null}
    </section>
  );
}