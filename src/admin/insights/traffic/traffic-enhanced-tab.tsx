import { useCallback, useEffect, useState } from 'react';

import { supabaseClient } from '../../supabase-client';
import { fetchEnhancedTraffic, type EnhancedTrafficPayload } from '../enhanced-data';
import { formatDateInput, trafficRpcParams } from '../insights-helpers';
import { insightsText } from '../insights-text';
import { TrafficBreakdownView } from './traffic-breakdown-view';
import { TrafficMetricsView } from './traffic-metrics-view';
import { TrafficToolbar } from './traffic-toolbar';

type TrafficEnhancedTabProps = {
  from: Date;
  to: Date;
};

export function TrafficEnhancedTab({ from, to }: TrafficEnhancedTabProps) {
  const client = supabaseClient;
  const [source, setSource] = useState('');
  const [campaign, setCampaign] = useState('');
  const [data, setData] = useState<EnhancedTrafficPayload | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick((n) => n + 1), []);
  const fromDay = formatDateInput(from);
  const toDay = formatDateInput(to);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    const params = trafficRpcParams({ from: fromDay, to: toDay, source, campaign });
    void fetchEnhancedTraffic(new Date(params.p_from), new Date(params.p_to), {
      source: params.p_source ?? undefined,
      campaign: params.p_campaign ?? undefined,
    }).then((result) => {
      if (cancelled) return;
      setError(!result);
      setData(result);
    });
    return () => {
      cancelled = true;
    };
  }, [client, tick, fromDay, toDay, source, campaign]);

  const loading = !data && !error;

  return (
    <section role="tabpanel">
      <TrafficToolbar
        source={source}
        campaign={campaign}
        sources={data?.sources ?? []}
        campaigns={data?.campaigns ?? []}
        onSource={setSource}
        onCampaign={setCampaign}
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
