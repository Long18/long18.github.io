import { useEffect, useState, type CSSProperties } from 'react';

import type { RetentionInsightsPayload } from '../enhanced-types';
import { fetchRetentionInsights, formatMetricValue } from '../enhanced-data';

import { StatCard } from '../board/stat-card';
import { formatCohortDate, retentionCellText, retentionSummary, retentionTint, week1Series } from './retention-logic';
import { SkeletonChart } from '../../kit/skeleton-chart';
import { retentionText as t } from './retention-text';
import { RetentionTrendCard } from './retention-trend-card';
import './retention-view.css';

type RetentionViewProps = {
  from: Date;
  /** End of the range; also "now" for deciding which weeks have not started. */
  to: Date;
  cohortSizeDays?: number;
  maxPeriods?: number;
};

type RetentionState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: RetentionInsightsPayload };

export function RetentionView({ from, to, cohortSizeDays = 7, maxPeriods = 8 }: RetentionViewProps) {
  const [state, setState] = useState<RetentionState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    void fetchRetentionInsights(from, to, cohortSizeDays, maxPeriods).then((result) => {
      if (!cancelled) setState(result ? { status: 'ready', data: result } : { status: 'error' });
    });
    return () => {
      cancelled = true;
    };
  }, [from, to, cohortSizeDays, maxPeriods]);

  if (state.status === 'loading') {
    return (
      <section role="tabpanel">
        <SkeletonChart label={t.loading} />
      </section>
    );
  }
  if (state.status === 'error') {
    return (
      <section role="tabpanel">
        <p className="muted" role="alert">
          {t.error}
        </p>
      </section>
    );
  }

  const cohorts = state.data.cohorts;
  const maxRate = Math.max(0, ...cohorts.flatMap((c) => c.periods.filter((p) => p.period > 0).map((p) => p.rate)));
  const weeks = Array.from({ length: maxPeriods }, (_, i) => i);

  const summary = retentionSummary(cohorts, to);

  return (
    <section role="tabpanel">
      <div className="stats" role="region" aria-label={t.statsAria}>
        <StatCard label={t.statCohorts} value={formatMetricValue(summary.cohorts)} hint={t.statCohortsHint} />
        <StatCard label={t.statVisitors} value={formatMetricValue(summary.visitors)} hint={t.statVisitorsHint} />
        <StatCard
          label={t.statWeek1}
          value={summary.week1 === null ? t.none : t.percent(summary.week1.toFixed(1))}
          hint={t.statWeek1Hint}
          trend={week1Series(cohorts, to).map((point) => point.value)}
        />
      </div>
      {cohorts.length > 0 ? <RetentionTrendCard cohorts={cohorts} now={to} /> : null}
      <section className="card">
        <div className="card__head">
          <h2>{t.title}</h2>
        </div>
        {cohorts.length === 0 ? (
          <div className="card__body">
            <p className="muted">{t.empty}</p>
          </div>
        ) : (
          <div className="retention">
            <table className="table">
              <thead>
                <tr>
                  <th>{t.colCohort}</th>
                  <th className="num">{t.colSize}</th>
                  {weeks.map((w) => (
                    <th key={w} className="num">
                      {t.colWeek(w)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {cohorts.map((cohort) => (
                  <tr key={cohort.cohortStart}>
                    <td>{formatCohortDate(cohort.cohortStart)}</td>
                    <td className="num">{formatMetricValue(cohort.cohortSize)}</td>
                    {weeks.map((w) => {
                      const period = cohort.periods.find((p) => p.period === w);
                      const text = period ? retentionCellText(period, to) : null;
                      if (!period || text === null) {
                        return (
                          <td key={w} className="num muted" title={t.notStarted}>
                            {t.none}
                          </td>
                        );
                      }
                      const tint = w === 0 ? '0%' : retentionTint(period.rate, maxRate);
                      return (
                        <td
                          key={w}
                          className="num retention__cell"
                          style={{ '--t': tint } as CSSProperties}
                          title={t.visitors(formatMetricValue(w === 0 ? cohort.cohortSize : period.retained))}
                        >
                          {text}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="muted retention__help">{t.help}</p>
      </section>
    </section>
  );
}
