import type { EnhancedTrafficPayload } from '../enhanced-data';
import { deltaOf } from '../board/board-logic';
import { StatList } from '../board/stat-list';
import { formatMetricValue } from '../insights-helpers';
import { insightsText } from '../insights-text';

type TrafficEngagementCardProps = {
  data: EnhancedTrafficPayload;
  previous: EnhancedTrafficPayload | null;
};

/** What visitors did once they came, each against the range before. */
export function TrafficEngagementCard({ data, previous }: TrafficEngagementCardProps) {
  const m = insightsText.metrics;
  const delta = (pick: (p: EnhancedTrafficPayload) => number) =>
    previous ? deltaOf(pick(data), pick(previous)) : undefined;
  const items = [
    { label: m.events, value: formatMetricValue(data.events), delta: delta((p) => p.events) },
    { label: m.eventsPerSession, value: data.avgEventsPerSession.toFixed(1), delta: delta((p) => p.avgEventsPerSession) },
    { label: m.projectsViewed, value: formatMetricValue(data.projectsViewed), delta: delta((p) => p.projectsViewed) },
    { label: m.signups, value: formatMetricValue(data.signups), delta: delta((p) => p.signups) },
  ];
  return (
    <section className="card">
      <div className="card__head">
        <div>
          <h2>{insightsText.cards.engagement}</h2>
          <p className="muted card__sub">{insightsText.cards.engagementSub}</p>
        </div>
      </div>
      <StatList items={items} />
    </section>
  );
}
