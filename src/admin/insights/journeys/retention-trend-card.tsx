import { ColumnChart, type ChartColumn } from '../board/column-chart';
import type { RetentionCohort } from '../enhanced-types';
import { formatCohortDate, week1Series } from './retention-logic';
import { retentionText as t } from './retention-text';

type RetentionTrendCardProps = {
  cohorts: RetentionCohort[];
  now: Date;
};

/** Week-1 return for each cohort side by side, so a week that brought people back stands out. */
export function RetentionTrendCard({ cohorts, now }: RetentionTrendCardProps) {
  const series = week1Series(cohorts, now);
  const columns: ChartColumn[] = series.map((point) => ({
    key: point.key,
    label: formatCohortDate(point.key),
    value: point.value,
  }));
  const finished = series.filter((point) => point.value !== null);
  const best = finished.reduce<(typeof finished)[number] | null>((top, p) => ((p.value ?? 0) > (top?.value ?? 0) ? p : top), null);
  const percent = (v: number) => t.percent(v % 1 === 0 ? String(v) : v.toFixed(1));

  return (
    <section className="card">
      <div className="card__head">
        <div>
          <h2>{t.trendTitle}</h2>
          <p className="muted card__sub">{t.trendSub}</p>
        </div>
      </div>
      <div className="card__body">
        <ColumnChart
          columns={columns}
          ariaLabel={t.trendTitle}
          summary={best ? t.trendSummary(formatCohortDate(best.key), percent(best.value ?? 0), finished.length) : t.trendNone}
          describe={(c) => (c.value === null ? t.trendRunning(c.label) : t.trendPoint(c.label, percent(c.value)))}
          format={percent}
        />
      </div>
    </section>
  );
}
