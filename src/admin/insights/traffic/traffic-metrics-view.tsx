import { formatMetricValue } from '../insights-helpers';
import { insightsText } from '../insights-text';
import type { TrafficInsightsPayload } from './traffic-data';

type TrafficMetricsViewProps = {
  data: TrafficInsightsPayload;
};

export function TrafficMetricsView({ data }: TrafficMetricsViewProps) {
  return (
    <div className="metrics" aria-label={insightsText.visitCountsAria}>
      <div className="card metric">
        <span className="metric__icon" aria-hidden="true">◷</span>
        <span className="metric__label">{insightsText.metrics.sessions}</span>
        <span className="metric__value">{formatMetricValue(data.sessions)}</span>
      </div>
      <div className="card metric">
        <span className="metric__icon" aria-hidden="true">≡</span>
        <span className="metric__label">{insightsText.metrics.events}</span>
        <span className="metric__value">{formatMetricValue(data.events)}</span>
      </div>
      <div className="card metric">
        <span className="metric__icon" aria-hidden="true">↗</span>
        <span className="metric__label">{insightsText.metrics.shares}</span>
        <span className="metric__value">{formatMetricValue(data.shares)}</span>
      </div>
      <div className="card metric">
        <span className="metric__icon" aria-hidden="true">#</span>
        <span className="metric__label">{insightsText.metrics.topCampaign}</span>
        <span className="metric__value">
          {data.topCampaign ? <span className="badge">{data.topCampaign}</span> : '—'}
        </span>
      </div>
      <div className="card metric">
        <span className="metric__icon" aria-hidden="true">☺</span>
        <span className="metric__label">{insightsText.metrics.signups}</span>
        <span className="metric__value">{formatMetricValue(data.signups)}</span>
      </div>
    </div>
  );
}