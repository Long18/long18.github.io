import type { EnhancedTrafficPayload } from '../enhanced-data';
import { deltaOf, deltaPoints } from '../board/board-logic';
import { StatCard } from '../board/stat-card';
import { formatDuration, formatMetricValue } from '../insights-helpers';
import { insightsText } from '../insights-text';
import { dailyBounceRate, type TrafficDay } from './traffic-daily-logic';

type TrafficMetricsViewProps = {
  data: EnhancedTrafficPayload;
  previous: EnhancedTrafficPayload | null;
  /** The range day by day, for each card's trend line; null without the daily RPC. */
  days: TrafficDay[] | null;
};

/** The four numbers that say how the range went, each against the range before it. */
export function TrafficMetricsView({ data, previous, days }: TrafficMetricsViewProps) {
  const m = insightsText.metrics;
  const h = insightsText.hints;
  const delta = (pick: (p: EnhancedTrafficPayload) => number, lowerIsBetter = false) =>
    previous ? deltaOf(pick(data), pick(previous), lowerIsBetter) : undefined;

  return (
    <div className="stats" role="region" aria-label={insightsText.metricsAria}>
      <StatCard
        label={m.sessions}
        value={formatMetricValue(data.sessions)}
        hint={h.sessions}
        delta={delta((p) => p.sessions)}
        trend={days?.map((d) => d.sessions)}
      />
      <StatCard
        label={m.uniqueVisitors}
        value={formatMetricValue(data.uniqueVisitors)}
        hint={h.uniqueVisitors}
        delta={delta((p) => p.uniqueVisitors)}
        trend={days?.map((d) => d.visitors)}
      />
      <StatCard
        label={m.avgSession}
        value={formatDuration(data.avgSessionDurationSec)}
        hint={h.avgSession}
        delta={delta((p) => p.avgSessionDurationSec)}
        trend={days?.map((d) => d.avgDurationSec)}
      />
      <StatCard
        label={m.bounceRate}
        value={insightsText.percent(data.bounceRate.toFixed(1))}
        hint={h.bounceRate}
        delta={previous ? deltaPoints(data.bounceRate, previous.bounceRate, true, insightsText.points) : undefined}
        trend={days ? dailyBounceRate(days) : undefined}
      />
    </div>
  );
}
