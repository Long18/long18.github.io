import { Link } from 'react-router';

import '../../admin-overview.css';

import { StatCard } from '../../insights/board/stat-card';
import type { InsightsRange } from '../../insights/insights-helpers';
import { InsightsRangeSeg } from '../../insights/insights-range-seg';
import { supabaseClient } from '../../supabase-client';
import { VisitorsActivityView } from './visitors-activity-view';
import type { PeriodDays } from './visitors-ranges';
import { VisitorsTrendsView } from './visitors-trends-view';
import { SkeletonChart } from '../../kit/skeleton-chart';
import { useVisitorsData } from './use-visitors-data';
import { visitorsText } from './visitors-text';

const toRange = (days: PeriodDays): InsightsRange => `${days}d`;
const toDays = (range: InsightsRange): PeriodDays => Number.parseInt(range, 10) as PeriodDays;

/** The Overview's Visitors: the same board pieces and range control as Insights, one period for every card. */
export function VisitorsView() {
  const client = supabaseClient;
  const { data, error, loading, period, setPeriod } = useVisitorsData(client);

  return (
    <>
      <header className="adm-subhead">
        <h2>{visitorsText.heading}</h2>
        <div className="adm-subhead__tools">
          <InsightsRangeSeg value={toRange(period)} onChange={(range) => setPeriod(toDays(range))} />
          <Link className="card__link" to={`/admin/insights?range=${toRange(period)}`}>
            {visitorsText.openInsights}
          </Link>
        </div>
      </header>
      {!client || error ? (
        // The range control stays, so one failed load can be retried with another period.
        <p className="muted" role="alert">
          {visitorsText.loadError}
        </p>
      ) : loading || !data ? (
        <SkeletonChart label={visitorsText.loading} />
      ) : (
        <>
          {data.period !== period ? (
            <p className="muted board-note" role="status">
              {visitorsText.loading}
            </p>
          ) : null}
          <div className="stats" role="region" aria-label={visitorsText.metricsAria}>
            {data.metrics.map((card) => (
              <StatCard
                key={card.label}
                label={card.label}
                value={card.value}
                hint={visitorsText.vsPrevious(data.period)}
                delta={card.delta}
                trend={card.trend}
              />
            ))}
          </div>
          <div className="board-row">
            <VisitorsTrendsView
              visits={data.visits}
              signups={data.signups}
              topProjects={data.topProjects}
              projectOpens={data.projectOpens}
              from={data.from}
            />
            <VisitorsActivityView rows={data.activity} />
          </div>
        </>
      )}
    </>
  );
}
