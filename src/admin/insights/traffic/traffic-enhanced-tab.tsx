import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

import { supabaseClient } from '../../supabase-client';
import { fetchEnhancedTraffic, type EnhancedTrafficPayload } from '../enhanced-data';
import { insightsRangeDates, previousRangeDates, rangeDays, type InsightsRange } from '../insights-helpers';
import { InsightsRangeSeg } from '../insights-range-seg';
import { insightsText } from '../insights-text';
import { TrafficBreakdownView, type TrafficDrill } from './traffic-breakdown-view';
import { fetchTrafficDaily, type TrafficFilters } from './traffic-daily-data';
import type { TrafficDaily } from './traffic-daily-logic';
import { TrafficDailyCard } from './traffic-daily-card';
import { TrafficMetricsView } from './traffic-metrics-view';
import { SkeletonRegion } from '../../../components/ui/skeleton-region';
import { SkeletonChart } from '../../kit/skeleton-chart';
import { SkeletonStats } from '../../kit/skeleton-stats';
import { trafficText } from './traffic-text';
import { TrafficToolbar } from './traffic-toolbar';

type TrafficEnhancedTabProps = {
  range: InsightsRange;
  onRange: (range: InsightsRange) => void;
};

type TrafficState = {
  /** The range and filters these numbers count; labels read it while a new request loads. */
  key: string;
  range: InsightsRange;
  current: EnhancedTrafficPayload;
  previous: EnhancedTrafficPayload | null;
  /** Null when the daily RPC is not on this project yet. */
  daily: TrafficDaily | null;
  dailyPrevious: TrafficDaily | null;
};

export function TrafficEnhancedTab({ range, onRange }: TrafficEnhancedTabProps) {
  const client = supabaseClient;
  const navigate = useNavigate();
  const [filters, setFilters] = useState<TrafficFilters>({});
  const [data, setData] = useState<TrafficState | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((n) => n + 1), []);
  const { source, campaign, medium } = filters;
  const key = `${range}|${source ?? ''}|${campaign ?? ''}|${medium ?? ''}|${tick}`;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    const f = { source, campaign, medium };
    const current = insightsRangeDates(range);
    const previous = previousRangeDates(range);
    void Promise.all([
      fetchEnhancedTraffic(current.from, current.to, f),
      fetchEnhancedTraffic(previous.from, previous.to, f),
      fetchTrafficDaily(current.from, current.to, f),
      fetchTrafficDaily(previous.from, previous.to, f),
    ]).then(([now, before, daily, dailyBefore]) => {
      if (cancelled) return;
      setError(!now);
      // A missing previous window only hides the changes; the range still shows.
      setData(now ? { key, range, current: now, previous: before, daily, dailyPrevious: dailyBefore } : null);
    });
    return () => {
      cancelled = true;
    };
  }, [client, key, range, source, campaign, medium]);

  const loading = !data && !error;
  const setFilter = (kind: keyof TrafficFilters, value: string) =>
    setFilters((prev) => ({ ...prev, [kind]: value || undefined }));
  const drill: TrafficDrill = {
    filters,
    onFilter: (kind, value) => setFilter(kind, filters[kind] === value ? '' : value),
    onPage: (path) => navigate(`/admin/insights?tab=journeys&page=${encodeURIComponent(path)}`),
    onCountry: (country) => navigate(`/admin/insights?tab=journeys&country=${encodeURIComponent(country)}`),
  };

  return (
    <section role="tabpanel">
      <div className="panel-toolbar">
        <InsightsRangeSeg value={range} onChange={onRange} />
        <TrafficToolbar
          filters={filters}
          sources={data?.current.sources ?? []}
          campaigns={data?.current.campaigns ?? []}
          mediums={data?.current.mediums ?? []}
          onFilter={setFilter}
          onClear={() => setFilters({})}
          onRefresh={refresh}
        />
      </div>
      {loading ? (
        <SkeletonRegion label={insightsText.loading}>
          <SkeletonStats />
          <SkeletonChart />
        </SkeletonRegion>
      ) : data && data.key !== key ? (
        <p className="muted board-note" role="status">
          {insightsText.loading}
        </p>
      ) : null}
      {error ? (
        <p className="muted" role="alert">
          {insightsText.error}
        </p>
      ) : null}
      {data ? (
        <>
          {data.previous ? <p className="muted board-note">{insightsText.compareNote(rangeDays(data.range))}</p> : null}
          <TrafficMetricsView data={data.current} previous={data.previous} days={data.daily?.days ?? null} />
          {data.daily ? (
            <TrafficDailyCard days={data.daily.days} previous={data.dailyPrevious?.days ?? []} />
          ) : (
            <p className="muted board-note">{trafficText.dailyMissing}</p>
          )}
          <TrafficBreakdownView data={data.current} previous={data.previous} daily={data.daily} drill={drill} />
        </>
      ) : null}
    </section>
  );
}
