/**
 * Retention Cohort View
 * Shows how many users return after N days/weeks
 */
import { useEffect, useState } from 'react';
import type { RetentionInsightsPayload, RetentionPeriod } from '../enhanced-types';
import { fetchRetentionInsights, formatDateTime, formatMetricValue } from '../enhanced-data';
import './retention-view.css';
import './retention-view-cells.css';

interface RetentionViewProps {
  from: Date;
  to: Date;
  cohortSizeDays?: number;
  maxPeriods?: number;
}

export function RetentionView({
  from,
  to,
  cohortSizeDays = 7,
  maxPeriods = 8,
}: RetentionViewProps) {
  const [data, setData] = useState<RetentionInsightsPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchRetentionInsights(from, to, cohortSizeDays, maxPeriods).then(result => {
      if (!cancelled) {
        setData(result);
        setLoading(false);
        if (!result) setError('Failed to load retention data');
      }
    });
    return () => { cancelled = true; };
  }, [from, to, cohortSizeDays, maxPeriods]);

  if (loading) {
    return (
      <div className="retention-view">
        <div className="retention-loading">Loading retention analysis...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="retention-view">
        <div className="retention-error">{error ?? 'No retention data available'}</div>
      </div>
    );
  }

  const cohorts = data.cohorts;

  // Find max rate for color scaling
  const maxRate = Math.max(
    ...cohorts.flatMap(c => c.periods.map(p => p.rate)),
    1
  );

  return (
    <section className="retention-view" role="region" aria-label="Retention cohorts">
      <div className="retention-header">
        <h3>📊 Retention Cohorts</h3>
        <div className="retention-meta">
          <span>📅 {from.toLocaleDateString()} – {to.toLocaleDateString()}</span>
          <span>📦 Cohort size: {cohortSizeDays} days</span>
          <span>🔄 {maxPeriods} periods</span>
        </div>
      </div>

      <div className="retention-table-container">
        <table className="retention-table">
          <thead>
            <tr>
              <th className="col-cohort">Cohort</th>
              <th className="col-size">Size</th>
              {Array.from({ length: maxPeriods }, (_, i) => (
                <th key={i} className="col-period">
                  Period {i}
                  <span className="period-date">
                    {cohorts[0]?.periods[i] && (
                      <>
                        <br />
                        {formatDateTime(cohorts[0].periods[i].periodStart).split(',')[0]} –
                        {formatDateTime(cohorts[0].periods[i].periodEnd).split(',')[0]}
                      </>
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {cohorts.map((cohort, cohortIndex) => (
              <tr key={cohort.cohortStart} className={cohortIndex === 0 ? 'current-cohort' : ''}>
                <td className="col-cohort">
                  <div className="cohort-label">
                    <span className="cohort-date">{formatDateTime(cohort.cohortStart).split(',')[0]}</span>
                    <span className="cohort-range">to {formatDateTime(cohort.cohortEnd).split(',')[0]}</span>
                  </div>
                </td>
                <td className="col-size">
                  <span className="cohort-size">{formatMetricValue(cohort.cohortSize)}</span>
                </td>
                {cohort.periods.map((period, periodIndex) => (
                  <td key={periodIndex} className="col-period-cell">
                    <RetentionCell
                      period={period}
                      cohortSize={cohort.cohortSize}
                      maxRate={maxRate}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        {cohorts.length === 0 && (
          <div className="retention-empty">No cohorts in this time range</div>
        )}
      </div>

      <div className="retention-legend">
        <h4>How to read</h4>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-color" style={{ background: 'linear-gradient(90deg, var(--scene-insights-background), var(--scene-insights-green))' }}></span>
            <span>Darker green = higher retention rate</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">🔄</span>
            <span>Period 0 = cohort week (100% by definition)</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">📉</span>
            <span>Drop-off shows users who didn't return</span>
          </div>
          <div className="legend-item">
            <span className="legend-icon">⭐</span>
            <span>Highlighted row = most recent cohort</span>
          </div>
        </div>
      </div>
    </section>
  );
}

interface RetentionCellProps {
  period: RetentionPeriod;
  cohortSize: number;
  maxRate: number;
}

function RetentionCell({ period, cohortSize, maxRate }: RetentionCellProps) {
  const intensity = maxRate > 0 ? period.rate / maxRate : 0;
  // red channel 63 to 185: green at no retention, green-peak at the highest rate
  const tint = `color-mix(in srgb, var(--scene-insights-green-peak) ${intensity * 100}%, var(--scene-insights-green))`;
  const bgColor = `color-mix(in srgb, ${tint} ${(0.15 + intensity * 0.25) * 100}%, transparent)`;
  const textColor = intensity > 0.5 ? 'var(--scene-insights-background)' : 'var(--scene-insights-green)';

  if (period.period === 0) {
    return (
      <div className="retention-cell period-zero" style={{ background: bgColor, color: textColor }}>
        <span className="cell-rate">100%</span>
        <span className="cell-count">{formatMetricValue(cohortSize)}</span>
      </div>
    );
  }

  return (
    <div className="retention-cell" style={{ background: bgColor, color: textColor }}>
      <span className="cell-rate">{period.rate.toFixed(1)}%</span>
      <span className="cell-count">{formatMetricValue(period.retained)}</span>
      {period.retained < cohortSize && (
        <span className="cell-drop">−{formatMetricValue(cohortSize - period.retained)}</span>
      )}
    </div>
  );
}