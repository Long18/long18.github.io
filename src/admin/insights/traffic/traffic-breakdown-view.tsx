import { useState } from 'react';

import type { BreakdownTab, RankRow } from '../insights-helpers';
import { insightsText } from '../insights-text';
import type { TrafficInsightsPayload } from './traffic-data';
import { TrafficRankList } from './traffic-rank-list';

const BREAKDOWN_ORDER: BreakdownTab[] = ['traffic', 'content', 'signups', 'conversion'];

type TrafficBreakdownViewProps = {
  data: TrafficInsightsPayload;
};

type CardSpec = { title: string; rows: RankRow[] };

function cardsForTab(tab: BreakdownTab, data: TrafficInsightsPayload): CardSpec[] {
  switch (tab) {
    case 'traffic':
      return [
        { title: insightsText.cards.trafficBySource, rows: data.bySource },
        { title: insightsText.cards.trafficByCampaign, rows: data.byCampaign },
      ];
    case 'content':
      return [
        { title: insightsText.cards.destinationPages, rows: data.byPage },
        { title: insightsText.cards.sharesByEntry, rows: [] },
      ];
    case 'signups':
      return [
        { title: insightsText.cards.signupsBySource, rows: data.signupsBySource },
        { title: insightsText.cards.signupsByCampaign, rows: [] },
      ];
    case 'conversion':
      return [
        { title: insightsText.cards.conversionFirst, rows: data.firstTouch },
        { title: insightsText.cards.conversionLast, rows: data.lastTouch },
      ];
    default:
      return [];
  }
}

export function TrafficBreakdownView({ data }: TrafficBreakdownViewProps) {
  const [tab, setTab] = useState<BreakdownTab>('traffic');
  const cards = cardsForTab(tab, data);

  return (
    <>
      <div className="seg tabs" role="tablist" aria-label={insightsText.breakdownAria}>
        {BREAKDOWN_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            tabIndex={tab === id ? 0 : -1}
            onClick={() => setTab(id)}
          >
            {insightsText.breakdownTabs[id]}
          </button>
        ))}
      </div>
      <div className="tables-2" role="tabpanel">
        {cards.map((card) => (
          <section key={card.title} className="card mini">
            <div className="card__head">
              <h2>{card.title}</h2>
            </div>
            <div className="card__body">
              <TrafficRankList rows={card.rows} />
            </div>
          </section>
        ))}
      </div>
    </>
  );
}