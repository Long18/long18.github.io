import { useEffect, useState, type CSSProperties } from 'react';

import type { FunnelInsightsPayload } from '../enhanced-types';
import { DEFAULT_FUNNEL_STEPS, fetchFunnelInsights, formatMetricValue } from '../enhanced-data';

import { StatCard } from '../board/stat-card';
import { funnelRows, funnelSummary } from './funnel-logic';
import { SkeletonChart } from '../../kit/skeleton-chart';
import { funnelText as t } from './funnel-text';
// The step bars reuse the rank bar.
import '../board/board-lists.css';
import './funnel-view.css';

type FunnelViewProps = {
  from: Date;
  to: Date;
  steps?: readonly string[];
};

type FunnelState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: FunnelInsightsPayload };

export function FunnelView({ from, to, steps = DEFAULT_FUNNEL_STEPS }: FunnelViewProps) {
  const [state, setState] = useState<FunnelState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;
    void fetchFunnelInsights(from, to, steps).then((result) => {
      if (!cancelled) setState(result ? { status: 'ready', data: result } : { status: 'error' });
    });
    return () => {
      cancelled = true;
    };
  }, [from, to, steps]);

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

  const rows = funnelRows(state.data.steps);
  const summary = funnelSummary(state.data.steps);

  return (
    <section role="tabpanel">
      <div className="stats" role="region" aria-label={t.statsAria}>
        <StatCard label={t.statStart} value={formatMetricValue(summary.start)} hint={t.statStartHint} />
        <StatCard label={t.statCompleted} value={formatMetricValue(summary.completed)} hint={t.statCompletedHint} />
        <StatCard label={t.statOverall} value={summary.overall} hint={t.statOverallHint} />
      </div>
      <section className="card">
        <div className="card__head">
          <h2>{t.title}</h2>
        </div>
        {summary.start === 0 ? (
          <div className="card__body">
            <p className="muted">{t.empty}</p>
          </div>
        ) : (
          <table className="table cards funnel">
            <thead>
              <tr>
                <th className="num">{t.colStep}</th>
                <th>{t.colName}</th>
                <th className="num">{t.colVisitors}</th>
                <th className="funnel__bar-col">{t.colBar}</th>
                <th className="num">{t.colConversion}</th>
                <th className="num">{t.colDropOff}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.key}>
                  <td className="num">{index + 1}</td>
                  <td data-label={t.colName}>
                    <b>{row.name}</b>
                  </td>
                  <td className="num" data-label={t.colVisitors}>
                    {formatMetricValue(row.count)}
                  </td>
                  <td className="funnel__bar-col">
                    <span className="rank__bar" style={{ '--w': row.width } as CSSProperties} />
                  </td>
                  <td className="num" data-label={t.colConversion}>
                    {row.conversion ?? t.none}
                  </td>
                  <td className="num" data-label={t.colDropOff}>
                    {row.dropOff ?? t.none}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </section>
  );
}
