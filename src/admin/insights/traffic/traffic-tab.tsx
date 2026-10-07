import { useCallback, useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';
import {
  defaultTrafficFilters,
  trafficRpcParams,
  type TrafficFilters,
} from '../insights-helpers';
import { insightsText } from '../insights-text';

import { mapTrafficPayload, type TrafficInsightsPayload } from './traffic-data';
import { TrafficBreakdownView } from './traffic-breakdown-view';
import { TrafficMetricsView } from './traffic-metrics-view';
import { TrafficToolbar } from './traffic-toolbar';

export function TrafficTab() {
  const client = supabaseClient;
  const [filters, setFilters] = useState<TrafficFilters>(() => defaultTrafficFilters());
  const [data, setData] = useState<TrafficInsightsPayload | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((n) => n + 1), []);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    const params = trafficRpcParams(filters);
    void client.rpc('owner_insights_traffic', params).then(({ data: raw, error: rpcError }) => {
      if (cancelled) return;
      if (rpcError) {
        setError(true);
        return;
      }
      const mapped = mapTrafficPayload(raw as Record<string, unknown> | null);
      if (!mapped) {
        setError(true);
        return;
      }
      setError(false);
      setData(mapped);
    });
    return () => {
      cancelled = true;
    };
  }, [client, tick, filters]);

  const loading = !data && !error;
  const sources = data?.sources ?? [];
  const campaigns = data?.campaigns ?? [];

  return (
    <section role="tabpanel">
      <TrafficToolbar
        filters={filters}
        sources={sources}
        campaigns={campaigns}
        onChange={setFilters}
        onRefresh={refresh}
      />
      {loading ? <p className="muted">{insightsText.loading}</p> : null}
      {error ? (
        <p className="muted" role="alert">
          {insightsText.error}
        </p>
      ) : null}
      {data ? (
        <>
          <TrafficMetricsView data={data} />
          <TrafficBreakdownView data={data} />
        </>
      ) : null}
    </section>
  );
}