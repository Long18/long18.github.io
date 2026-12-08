import { useState } from 'react';

import { ColumnChart, type ChartColumn } from '../board/column-chart';
import { activeDays, busiestDay, type TrafficDay } from './traffic-daily-logic';
import { trafficText as t } from './traffic-text';

type Metric = 'sessions' | 'visitors';

type TrafficDailyCardProps = {
  days: TrafficDay[];
  /** The range before, day for day; empty when it could not be read. */
  previous: TrafficDay[];
};

// Noon keeps the date on its day in every time zone.
const dayLabel = (day: string, long = false) =>
  new Date(`${day}T12:00:00`).toLocaleDateString('en-US', long ? { weekday: 'short', month: 'short', day: 'numeric' } : { month: 'short', day: 'numeric' });

/** The range day by day: how many came, on how many days, and the busiest one. */
export function TrafficDailyCard({ days, previous }: TrafficDailyCardProps) {
  const [metric, setMetric] = useState<Metric>('sessions');
  const unit = metric === 'sessions' ? 'session' : 'visitor';
  const total = days.reduce((sum, d) => sum + d[metric], 0);
  const busiest = busiestDay(days);

  const columns: ChartColumn[] = days.map((d, i) => ({
    key: d.day,
    label: dayLabel(d.day),
    value: d[metric],
    previous: previous[i]?.[metric] ?? null,
  }));
  const describe = (c: ChartColumn) =>
    t.dayReadout(dayLabel(c.key, true), c.value ?? 0, unit, previous.length ? (c.previous ?? 0) : null);

  return (
    <section className="card traffic-daily">
      <div className="card__head">
        <div>
          <h2>{t.dailyTitle}</h2>
          <p className="muted card__sub">{t.dailySub}</p>
        </div>
        <div className="seg" role="group" aria-label={t.metricAria}>
          {(['sessions', 'visitors'] as const).map((m) => (
            <button key={m} type="button" aria-pressed={metric === m} onClick={() => setMetric(m)}>
              {t[m]}
            </button>
          ))}
        </div>
      </div>
      <div className="card__body">
        <ColumnChart
          columns={columns}
          ariaLabel={t.dailyAria}
          summary={
            total === 0
              ? t.dailyEmpty
              : t.dailySummary(total, unit, activeDays(days), days.length, busiest ? dayLabel(busiest.day) : null)
          }
          describe={describe}
          lastLabel={t.today}
        />
      </div>
    </section>
  );
}
