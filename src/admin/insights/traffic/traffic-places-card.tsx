import { useState } from 'react';

import { RankList } from '../board/rank-list';
import type { TrafficDaily } from './traffic-daily-logic';
import { trafficText as t } from './traffic-text';

type TrafficPlacesCardProps = {
  daily: TrafficDaily;
  /** Visits in the range, so the head can say how many have a place. */
  sessions: number;
  onCountry: (country: string) => void;
};

/** Countries (every visit) or cities (consented visits), each as a share of the visits with a place. */
export function TrafficPlacesCard({ daily, sessions, onCountry }: TrafficPlacesCardProps) {
  const [view, setView] = useState<'countries' | 'cities'>('countries');
  const rows = view === 'countries' ? daily.byCountry : daily.byCity;

  return (
    <section className="card rank-card">
      <div className="card__head">
        <div>
          <h2>{t.placesTitle}</h2>
          <p className="muted card__sub">{t.placesSub}</p>
        </div>
        <div className="seg" role="group" aria-label={t.placesAria}>
          {(['countries', 'cities'] as const).map((v) => (
            <button key={v} type="button" aria-pressed={view === v} onClick={() => setView(v)}>
              {t[v]}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-head">
        <span className="muted card__sub">{t.placesHead(daily.byCountry.length, daily.located, sessions)}</span>
      </div>
      <div className="card__body">
        <RankList
          rows={rows}
          empty={t.placesEmpty}
          total={daily.located}
          limit={10}
          onSelect={view === 'countries' ? onCountry : undefined}
          selectLabel={t.openCountry}
        />
      </div>
    </section>
  );
}
