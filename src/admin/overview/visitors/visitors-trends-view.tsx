import { useId, useState } from 'react';

import { sumValues } from '../../insights/board/board-logic';
import { ColumnChart, type ChartColumn } from '../../insights/board/column-chart';
import { RankList } from '../../insights/board/rank-list';
import '../../insights/board/board-chart.css';
import { visitorsText as t } from './visitors-text';

type TrendTab = 'visits' | 'signups' | 'top';

type VisitorsTrendsViewProps = {
  visits: number[];
  signups: number[];
  topProjects: { key: string; value: number }[];
  projectOpens: number;
  /** First day of the period. */
  from: Date;
};

const dayLabel = (date: Date) => date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
const plusDays = (date: Date, days: number) => {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
};

/** One card, three readings of the period: a headline total, what it is, then the chart or list. */
export function VisitorsTrendsView({ visits, signups, topProjects, projectOpens, from }: VisitorsTrendsViewProps) {
  const [tab, setTab] = useState<TrendTab>('visits');
  const base = useId();

  const tabs: { id: TrendTab; label: string }[] = [
    { id: 'visits', label: t.tabVisits },
    { id: 'signups', label: t.tabSignups },
    { id: 'top', label: t.tabTopProjects },
  ];

  const peak = Math.max(0, ...visits);
  const head = {
    visits: { total: sumValues(visits.map((value) => ({ value }))), unit: t.visitsTotal, sub: t.visitsPeak(dayLabel(plusDays(from, visits.indexOf(peak))), peak) },
    signups: { total: sumValues(signups.map((value) => ({ value }))), unit: t.signupsTotal, sub: t.signupsSub },
    top: { total: projectOpens, unit: t.topTotal, sub: t.topSub },
  }[tab];

  // Visits: one column a day. Sign-ups: one a week, named by the week's first day.
  const columns: ChartColumn[] = (tab === 'visits' ? visits : signups).map((value, i) => {
    const day = plusDays(from, tab === 'visits' ? i : i * 7);
    return { key: `${tab}${i}`, label: dayLabel(day), value };
  });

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
        {tab === 'top' ? <span className="muted card__sub">{head.sub}</span> : null}
      </div>
      <div className="trends__body" id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${tab}`}>
        <div>
          {tab === 'top' ? (
            <RankList rows={topProjects} empty={t.emptyRank} total={projectOpens} />
          ) : (
            <ColumnChart
              columns={columns}
              ariaLabel={tab === 'visits' ? t.chartVisitsAria : t.chartSignupsAria}
              summary={head.sub}
              describe={(c) => (tab === 'visits' ? t.dayPoint(c.label, c.value ?? 0) : t.weekPoint(c.label, c.value ?? 0))}
              lastLabel={tab === 'visits' ? t.today : undefined}
            />
          )}
        </div>
      </div>
    </section>
  );
}
