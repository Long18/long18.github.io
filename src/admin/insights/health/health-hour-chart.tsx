import { hourBarGeometry, type HealthHour } from './health-logic';
import { healthText as t } from './health-text';

type HealthHourChartProps = {
  hours: HealthHour[];
};

export function HealthHourChart({ hours }: HealthHourChartProps) {
  const counts = hours.map((h) => h.current);
  const bars = hourBarGeometry(counts);

  return (
    <section className="card">
      <div className="card__head">
        <h2>{t.eventsByHour}</h2>
      </div>
      <div className="trends__body">
        <div>
          <svg
            className="chart"
            viewBox="0 0 600 220"
            preserveAspectRatio="none"
            role="img"
            aria-label={t.chartAria}
          >
            {bars.map((bar, index) => (
              <rect
                key={hours[index]?.start ?? index}
                className="chart__bar"
                x={bar.x}
                y={bar.y}
                width={bar.w}
                height={bar.h}
              />
            ))}
          </svg>
        </div>
      </div>
    </section>
  );
}