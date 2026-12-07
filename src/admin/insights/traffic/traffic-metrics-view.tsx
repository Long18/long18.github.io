import { formatMetricValue } from '../insights-helpers';
import { insightsText } from '../insights-text';
import type { EnhancedTrafficPayload } from '../enhanced-data';

type TrafficMetricsViewProps = {
  data: EnhancedTrafficPayload;
};

export function TrafficMetricsView({ data }: TrafficMetricsViewProps) {
  const m = insightsText.metrics;
  const seconds = Math.max(0, Math.round(data.avgSessionDurationSec));
  const metrics = [
    { label: m.sessions, value: formatMetricValue(data.sessions) },
    { label: m.uniqueVisitors, value: formatMetricValue(data.uniqueVisitors) },
    { label: m.events, value: formatMetricValue(data.events) },
    { label: m.eventsPerSession, value: data.avgEventsPerSession.toFixed(1) },
    { label: m.bounceRate, value: insightsText.percent(data.bounceRate.toFixed(1)) },
    { label: m.signups, value: formatMetricValue(data.signups) },
    { label: m.projectsViewed, value: formatMetricValue(data.projectsViewed) },
    { label: m.avgSession, value: insightsText.duration(Math.floor(seconds / 60), seconds % 60) },
  ];

  return (
    <div className="metrics metrics--plain" role="region" aria-label={insightsText.metricsAria}>
      {metrics.map((metric) => (
        <div key={metric.label} className="card metric">
          <span className="metric__label">{metric.label}</span>
          <span className="metric__value">{metric.value}</span>
        </div>
      ))}
    </div>
  );
}
