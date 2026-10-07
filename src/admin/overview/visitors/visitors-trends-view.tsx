import { useId, useState } from 'react';

import type { PeriodDays } from './visitors-ranges';
import { VisitorsChartSvg } from './visitors-chart-svg';
import { VisitorsRankView } from './visitors-rank-view';
import { visitorsText } from './visitors-text';

type TrendTab = 'visits' | 'signups' | 'top';

type VisitorsTrendsViewProps = {
  visits: number[];
  signups: number[];
  topProjects: { key: string; value: number }[];
  period: PeriodDays;
  onPeriod: (days: PeriodDays) => void;
};

export function VisitorsTrendsView({
  visits,
  signups,
  topProjects,
  period,
  onPeriod,
}: VisitorsTrendsViewProps) {
  const [tab, setTab] = useState<TrendTab>('visits');
  const base = useId();
  const visitsId = `${base}-visits`;
  const signupsId = `${base}-signups`;
  const topId = `${base}-top`;

  const tabs: { id: TrendTab; label: string; panel: string; control: string }[] = [
    { id: 'visits', label: visitorsText.tabVisits, panel: visitsId, control: `${base}-tab-visits` },
    { id: 'signups', label: visitorsText.tabSignups, panel: signupsId, control: `${base}-tab-signups` },
    { id: 'top', label: visitorsText.tabTopProjects, panel: topId, control: `${base}-tab-top` },
  ];

  return (
    <section className="card trends">
      <div className="card__head">
        <div className="seg" role="tablist" aria-label={visitorsText.trendsAria}>
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={t.control}
              aria-controls={t.panel}
              aria-selected={tab === t.id}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="seg" data-single aria-label={visitorsText.periodAria}>
          {([7, 30, 90] as const).map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={period === days}
              onClick={() => onPeriod(days)}
            >
              {days === 7 ? visitorsText.period7 : days === 30 ? visitorsText.period30 : visitorsText.period90}
            </button>
          ))}
        </div>
      </div>
      <div className="trends__body">
        <div
          id={visitsId}
          role="tabpanel"
          aria-labelledby={`${base}-tab-visits`}
          hidden={tab !== 'visits'}
        >
          {tab === 'visits' ? (
            <VisitorsChartSvg
              kind="area"
              values={visits}
              days={period}
              ariaLabel={visitorsText.chartVisitsAria}
            />
          ) : null}
        </div>
        <div
          id={signupsId}
          role="tabpanel"
          aria-labelledby={`${base}-tab-signups`}
          hidden={tab !== 'signups'}
        >
          {tab === 'signups' ? (
            <VisitorsChartSvg
              kind="bars"
              values={signups}
              days={period}
              ariaLabel={visitorsText.chartSignupsAria}
              unit="Week"
            />
          ) : null}
        </div>
        <div id={topId} role="tabpanel" aria-labelledby={`${base}-tab-top`} hidden={tab !== 'top'}>
          {tab === 'top' ? <VisitorsRankView rows={topProjects} /> : null}
        </div>
      </div>
    </section>
  );
}