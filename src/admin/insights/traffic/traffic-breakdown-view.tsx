import type { RankRow } from '../insights-helpers';
import { insightsText } from '../insights-text';
import type { EnhancedTrafficPayload } from '../enhanced-data';
import { TrafficRankList } from './traffic-rank-list';

type TrafficBreakdownViewProps = {
  data: EnhancedTrafficPayload;
};

const ROW_LIMIT = 10;

export function TrafficBreakdownView({ data }: TrafficBreakdownViewProps) {
  const cards: Array<{ title: string; rows: RankRow[] }> = [
    { title: insightsText.cards.bySource, rows: data.bySource },
    { title: insightsText.cards.byCampaign, rows: data.byCampaign },
    { title: insightsText.cards.byMedium, rows: data.byMedium },
    { title: insightsText.cards.byDevice, rows: data.byDevice },
    { title: insightsText.cards.byLocale, rows: data.byLocale },
    { title: insightsText.cards.topPages, rows: data.byPage },
  ];

  return (
    <div className="tables-2" role="region" aria-label={insightsText.breakdownsAria}>
      {cards.map((card) => (
        <section key={card.title} className="card mini">
          <div className="card__head">
            <h2>{card.title}</h2>
          </div>
          <div className="card__body">
            <TrafficRankList rows={(card.rows ?? []).slice(0, ROW_LIMIT)} />
          </div>
        </section>
      ))}
    </div>
  );
}
