/**
 * Enhanced Traffic Tab
 * Shows traffic insights with device/locale breakdown, bounce rate, session duration
 */
import { useCallback, useEffect, useState } from 'react';
import { supabaseClient } from '../../supabase-client';
import { defaultTrafficFilters, trafficRpcParams, type TrafficFilters } from '../insights-helpers';
import { insightsText } from '../insights-text';
import { fetchEnhancedTraffic, type EnhancedTrafficPayload, formatMetricValue } from '../enhanced-data';
import { TrafficToolbar } from './traffic-toolbar';
import './traffic-enhanced-tab.css';

export function TrafficEnhancedTab() {
  const client = supabaseClient;
  const [filters, setFilters] = useState<TrafficFilters>(() => defaultTrafficFilters());
  const [data, setData] = useState<EnhancedTrafficPayload | null>(null);
  const [error, setError] = useState(!client);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick(n => n + 1), []);

  useEffect(() => {
    if (!client) return;
    let cancelled = false;
    const params = trafficRpcParams(filters);
    fetchEnhancedTraffic(
      new Date(params.p_from),
      new Date(params.p_to),
      { source: params.p_source ?? undefined, campaign: params.p_campaign ?? undefined, medium: params.p_medium ?? undefined }
    ).then(result => {
      if (cancelled) return;
      setError(!result);
      setData(result);
    });
    return () => { cancelled = true; };
  }, [client, tick, filters]);

  const loading = !data && !error;

  return (
    <section role="tabpanel" className="traffic-enhanced-tab">
      <TrafficToolbar
        filters={filters}
        sources={data?.sources ?? []}
        campaigns={data?.campaigns ?? []}
        onChange={setFilters}
        onRefresh={refresh}
      />

      {loading && <p className="muted">{insightsText.loading}</p>}
      {error && !loading && (
        <p className="muted" role="alert">{insightsText.error}</p>
      )}

      {data && (
        <>
          <EnhancedTrafficMetricsView data={data} />
          <EnhancedTrafficBreakdownView data={data} />
        </>
      )}
    </section>
  );
}

function EnhancedTrafficMetricsView({ data }: { data: EnhancedTrafficPayload }) {
  const metrics = [
    { label: 'Sessions', value: formatMetricValue(data.sessions), icon: '📊' },
    { label: 'Unique Visitors', value: formatMetricValue(data.uniqueVisitors), icon: '👥' },
    { label: 'Events', value: formatMetricValue(data.events), icon: '📍' },
    { label: 'Avg Events/Session', value: data.avgEventsPerSession.toFixed(1), icon: '📈' },
    { label: 'Bounce Rate', value: `${data.bounceRate.toFixed(1)}%`, icon: '📉' },
    { label: 'Signups', value: formatMetricValue(data.signups), icon: '🎉' },
    { label: 'Projects Viewed', value: formatMetricValue(data.projectsViewed), icon: '📁' },
    { label: 'Avg Session Duration', value: `${Math.round(data.avgSessionDurationSec / 60)}m ${data.avgSessionDurationSec % 60}s`, icon: '⏱️' },
  ];

  return (
    <div className="metrics-grid" role="region" aria-label="Key metrics">
      {metrics.map((metric, index) => (
        <div key={index} className="metric-card">
          <div className="metric-icon">{metric.icon}</div>
          <div className="metric-value">{metric.value}</div>
          <div className="metric-label">{metric.label}</div>
        </div>
      ))}
    </div>
  );
}

function EnhancedTrafficBreakdownView({ data }: { data: EnhancedTrafficPayload }) {
  const breakdowns = [
    { title: 'By Source', key: 'source', data: data.bySource, all: data.sources },
    { title: 'By Campaign', key: 'campaign', data: data.byCampaign, all: data.campaigns },
    { title: 'By Medium', key: 'medium', data: data.byMedium, all: data.mediums },
    { title: 'By Device', key: 'device', data: data.byDevice, all: data.devices },
    { title: 'By Locale', key: 'locale', data: data.byLocale, all: data.locales },
    { title: 'Top Pages', key: 'page', data: data.byPage, all: [] },
  ];

  return (
    <div className="breakdown-grid" role="region" aria-label="Traffic breakdowns">
      {breakdowns.map((breakdown, index) => (
        <div key={index} className="breakdown-card">
          <h4>{breakdown.title}</h4>
          <RankList data={breakdown.data} />
        </div>
      ))}
    </div>
  );
}

function RankList({ data }: { data: { key: string; value: number }[] }) {
  const maxValue = Math.max(...data.map(d => d.value), 1);

  return (
    <ul className="rank-list">
      {data.slice(0, 10).map((row, index) => (
        <li key={row.key} className="rank-item">
          <span className="rank-position">#{index + 1}</span>
          <span className="rank-key" title={row.key}>{row.key}</span>
          <div className="rank-bar-container">
            <div
              className="rank-bar"
              style={{ width: `${(row.value / maxValue) * 100}%` }}
            />
          </div>
          <span className="rank-value">{formatMetricValue(row.value)}</span>
        </li>
      ))}
      {data.length === 0 && <li className="rank-empty">No data</li>}
    </ul>
  );
}