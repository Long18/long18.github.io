import { formatMetricValue } from '../insights-helpers';
import { hourBarGeometry, hourOfStart, type HealthHour } from './health-logic';
import { healthText as t } from './health-text';

type HealthHourChartProps = {
  hours: HealthHour[];
};

const AXIS_STEP = 6;

function labelFor(start: string): string {
  const hour = hourOfStart(start);
  return hour === null ? '' : t.hourLabel(hour);
}

export function HealthHourChart({ hours }: HealthHourChartProps) {
  const bars = hourBarGeometry(hours.map((h) => h.current));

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
            {bars.map((bar, index) => {
              const hour = hours[index];
              return (
                <rect
                  key={hour?.start ?? index}
                  className="chart__bar"
                  x={bar.x}
                  y={bar.y}
                  width={bar.w}
                  height={bar.h}
                >
                  <title>{t.barTitle(labelFor(hour?.start ?? ''), formatMetricValue(hour?.current ?? 0))}</title>
                </rect>
              );
            })}
          </svg>
          <div className="chart__axis" aria-hidden="true">
            {hours.map((hour, index) =>
              index % AXIS_STEP === 0 ? (
                <span key={hour.start || index} style={{ gridColumn: `${index + 1} / span ${AXIS_STEP}` }}>
                  {labelFor(hour.start)}
                </span>
              ) : null,
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
