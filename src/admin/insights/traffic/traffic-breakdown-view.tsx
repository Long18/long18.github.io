import type { EnhancedTrafficPayload } from '../enhanced-data';
import { RankCard } from '../board/rank-card';
import { ShareBar } from '../board/share-bar';
import { insightsText } from '../insights-text';
import type { TrafficFilters } from './traffic-daily-data';
import type { TrafficDaily } from './traffic-daily-logic';
import { TrafficEngagementCard } from './traffic-engagement-card';
import { TrafficPlacesCard } from './traffic-places-card';
import { trafficText as t } from './traffic-text';

export type TrafficDrill = {
  filters: TrafficFilters;
  /** Turn a source, campaign or medium filter on, or off when it is already on. */
  onFilter: (kind: keyof TrafficFilters, key: string) => void;
  /** Open Journeys at the sessions that viewed a page or came from a country. */
  onPage: (path: string) => void;
  onCountry: (country: string) => void;
};

type TrafficBreakdownViewProps = {
  data: EnhancedTrafficPayload;
  previous: EnhancedTrafficPayload | null;
  daily: TrafficDaily | null;
  drill: TrafficDrill;
};

const ROW_LIMIT = 8;

function ShareCard({ title, sub, rows }: { title: string; sub: string; rows: EnhancedTrafficPayload['byDevice'] }) {
  return (
    <section className="card">
      <div className="card__head">
        <div>
          <h2>{title}</h2>
          <p className="muted card__sub">{sub}</p>
        </div>
      </div>
      <div className="card__body">
        <ShareBar rows={rows} otherLabel={insightsText.other} empty={insightsText.emptyRank} />
      </div>
    </section>
  );
}

/** Where visits came from and how they split, then pages beside places, then the smaller lists. Rows drill down. */
export function TrafficBreakdownView({ data, previous, daily, drill }: TrafficBreakdownViewProps) {
  const c = insightsText.cards;
  const empty = insightsText.emptyRank;
  const filterCard = (kind: keyof TrafficFilters) => ({
    empty,
    limit: ROW_LIMIT,
    total: data.sessions,
    onSelect: (key: string) => drill.onFilter(kind, key),
    selectedKey: drill.filters[kind],
    selectLabel: t.filterBy,
  });

  return (
    <div role="region" aria-label={insightsText.breakdownsAria}>
      <div className="board-row">
        <RankCard title={c.bySource} sub={c.bySourceSub} rows={data.bySource} {...filterCard('source')} />
        <div className="board-stack">
          <ShareCard title={c.byDevice} sub={c.byDeviceSub} rows={data.byDevice} />
          <ShareCard title={c.byLocale} sub={t.languagesSub} rows={data.byLocale} />
        </div>
      </div>
      <div className="board-row">
        <RankCard
          title={c.topPages}
          rows={data.byPage}
          empty={empty}
          limit={ROW_LIMIT}
          onSelect={drill.onPage}
          selectLabel={t.openSessions}
        />
        {daily ? (
          <TrafficPlacesCard daily={daily} sessions={data.sessions} onCountry={drill.onCountry} />
        ) : (
          <TrafficEngagementCard data={data} previous={previous} />
        )}
      </div>
      <div className={daily ? 'board-grid board-grid--3' : 'board-grid'}>
        {daily ? <TrafficEngagementCard data={data} previous={previous} /> : null}
        <RankCard title={c.byCampaign} rows={data.byCampaign} {...filterCard('campaign')} />
        <RankCard title={c.byMedium} rows={data.byMedium} {...filterCard('medium')} />
      </div>
    </div>
  );
}
