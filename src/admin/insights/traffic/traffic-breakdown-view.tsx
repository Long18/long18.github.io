import type { EnhancedTrafficPayload } from '../enhanced-data';
import { deltaOf } from '../board/board-logic';
import { RankCard } from '../board/rank-card';
import { ShareBar } from '../board/share-bar';
import { StatList } from '../board/stat-list';
import { formatMetricValue } from '../insights-helpers';
import { insightsText } from '../insights-text';

type TrafficBreakdownViewProps = {
  data: EnhancedTrafficPayload;
  previous: EnhancedTrafficPayload | null;
};

const ROW_LIMIT = 8;

/** Where visits came from beside how they split and what they did, then the smaller breakdowns. */
export function TrafficBreakdownView({ data, previous }: TrafficBreakdownViewProps) {
  const c = insightsText.cards;
  const m = insightsText.metrics;
  const empty = insightsText.emptyRank;
  const delta = (pick: (p: EnhancedTrafficPayload) => number) =>
    previous ? deltaOf(pick(data), pick(previous)) : undefined;

  const engagement = [
    { label: m.events, value: formatMetricValue(data.events), delta: delta((p) => p.events) },
    {
      label: m.eventsPerSession,
      value: data.avgEventsPerSession.toFixed(1),
      delta: delta((p) => p.avgEventsPerSession),
    },
    { label: m.projectsViewed, value: formatMetricValue(data.projectsViewed), delta: delta((p) => p.projectsViewed) },
    { label: m.signups, value: formatMetricValue(data.signups), delta: delta((p) => p.signups) },
  ];

  return (
    <div role="region" aria-label={insightsText.breakdownsAria}>
      <div className="board-row">
        <RankCard title={c.bySource} sub={c.bySourceSub} rows={data.bySource} empty={empty} limit={ROW_LIMIT} total={data.sessions} />
        <div className="board-stack">
          <section className="card">
            <div className="card__head">
              <div>
                <h2>{c.byDevice}</h2>
                <p className="muted card__sub">{c.byDeviceSub}</p>
              </div>
            </div>
            <div className="card__body">
              <ShareBar rows={data.byDevice} otherLabel={insightsText.other} empty={empty} />
            </div>
          </section>
          <section className="card">
            <div className="card__head">
              <div>
                <h2>{c.engagement}</h2>
                <p className="muted card__sub">{c.engagementSub}</p>
              </div>
            </div>
            <StatList items={engagement} />
          </section>
        </div>
      </div>
      <div className="board-grid">
        <RankCard title={c.topPages} rows={data.byPage} empty={empty} limit={ROW_LIMIT} />
        <RankCard title={c.byCampaign} rows={data.byCampaign} empty={empty} limit={ROW_LIMIT} total={data.sessions} />
        <RankCard title={c.byMedium} rows={data.byMedium} empty={empty} limit={ROW_LIMIT} total={data.sessions} />
        <RankCard title={c.byLocale} rows={data.byLocale} empty={empty} limit={ROW_LIMIT} total={data.sessions} />
      </div>
    </div>
  );
}
