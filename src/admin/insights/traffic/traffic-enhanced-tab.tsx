import { useCallback, useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';
import { fetchEnhancedTraffic, type EnhancedTrafficPayload } from '../enhanced-data';
import { insightsRangeDates, previousRangeDates, rangeDays, type InsightsRange } from '../insights-helpers';
import { InsightsRangeSeg } from '../insights-range-seg';
import { insightsText } from '../insights-text';
import { TrafficBreakdownView } from './traffic-breakdown-view';
import { TrafficMetricsView } from './traffic-metrics-view';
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
};

export function TrafficEnhancedTab({ range, onRange }: TrafficEnhancedTabProps) {
  const client = supabaseClient;
  const [source, setSource] = useState('');
  const [campaign, setCampaign] = useState('');
  const [data, setData] = useState<TrafficState | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((n) => n + 1), []);
  const key = `${range}|${source}|${campaign}|${tick}`;

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    const filters = { source: source || undefined, campaign: campaign || undefined };
    const current = insightsRangeDates(range);
    const previous = previousRangeDates(range);
    void Promise.all([
      fetchEnhancedTraffic(current.from, current.to, filters),
      fetchEnhancedTraffic(previous.from, previous.to, filters),
    ]).then(([now, before]) => {
      if (cancelled) return;
      setError(!now);
      // A missing previous window only hides the changes; the range still shows.
      setData(now ? { key, range, current: now, previous: before } : null);
    });
    return () => {
      cancelled = true;
    };
  }, [client, key, range, source, campaign]);

  const loading = !data && !error;

  return (
    <section role="tabpanel">
      <div className="panel-toolbar">
        <InsightsRangeSeg value={range} onChange={onRange} />
        <TrafficToolbar
          source={source}
          campaign={campaign}
          sources={data?.current.sources ?? []}
          campaigns={data?.current.campaigns ?? []}
          onSource={setSource}
          onCampaign={setCampaign}
          onRefresh={refresh}
        />
      </div>
      {loading || (data && data.key !== key) ? (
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
          <TrafficMetricsView data={data.current} previous={data.previous} />
          <TrafficBreakdownView data={data.current} previous={data.previous} />
        </>
      ) : null}
    </section>
  );
}
