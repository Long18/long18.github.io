import { useId, useState } from 'react';

import { sumValues } from '../../insights/board/board-logic';
import { RankList } from '../../insights/board/rank-list';
import '../../insights/board/board-chart.css';
import type { PeriodDays } from './visitors-ranges';
import { VisitorsChartSvg } from './visitors-chart-svg';
import { visitorsText as t } from './visitors-text';

type TrendTab = 'visits' | 'signups' | 'top';

type VisitorsTrendsViewProps = {
  visits: number[];
  signups: number[];
  topProjects: { key: string; value: number }[];
  projectOpens: number;
  period: PeriodDays;
  /** First day of the period. */
  from: Date;
};

const dayLabel = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

/** One card, three readings of the period: a headline total, what it is, then the chart or list. */
export function VisitorsTrendsView({ visits, signups, topProjects, projectOpens, period, from }: VisitorsTrendsViewProps) {
  const [tab, setTab] = useState<TrendTab>('visits');
  const base = useId();

  const tabs: { id: TrendTab; label: string }[] = [
    { id: 'visits', label: t.tabVisits },
    { id: 'signups', label: t.tabSignups },
    { id: 'top', label: t.tabTopProjects },
  ];

  const head = {
    visits: { total: sumValues(visits.map((value) => ({ value }))), unit: t.visitsTotal, sub: t.visitsPeak(Math.max(0, ...visits)) },
    signups: { total: sumValues(signups.map((value) => ({ value }))), unit: t.signupsTotal, sub: t.signupsSub },
    top: { total: projectOpens, unit: t.topTotal, sub: t.topSub },
  }[tab];

  return (
    <section className="card trends">
      <div className="card__head">
        <div className="seg" role="tablist" aria-label={t.trendsAria}>
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`${base}-tab-${item.id}`}
              aria-controls={`${base}-panel`}
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
      <div className="chart-head">
        <span>
          <b>{head.total.toLocaleString('en-US')}</b> <span className="muted">{head.unit}</span>
        </span>
        <span className="muted card__sub">{head.sub}</span>
      </div>
      <div className="trends__body" id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${tab}`}>
        <div>
          {tab === 'top' ? (
            <RankList rows={topProjects} empty={t.emptyRank} total={projectOpens} />
          ) : (
            <>
              <VisitorsChartSvg
                kind={tab === 'visits' ? 'area' : 'bars'}
                values={tab === 'visits' ? visits : signups}
                days={period}
                ariaLabel={tab === 'visits' ? t.chartVisitsAria : t.chartSignupsAria}
                unit={t.week}
              />
              <div className="chart__ends" aria-hidden="true">
                <span>{dayLabel(from)}</span>
                <span>{t.today}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
