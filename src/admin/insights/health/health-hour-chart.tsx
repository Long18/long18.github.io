import { formatMetricValue } from '../insights-helpers';
import '../board/board-chart.css';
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

/** Each hour's events, with the same hour a day earlier behind it in grey. */
export function HealthHourChart({ hours }: HealthHourChartProps) {
  const max = Math.max(1, ...hours.map((h) => Math.max(h.current, h.previous)));
  const bars = hourBarGeometry(
    hours.map((h) => h.current),
    600,
    220,
    max,
  );
  const previousBars = hourBarGeometry(
    hours.map((h) => h.previous),
    600,
    220,
    max,
  );

  return (
    <section className="card">
      <div className="card__head">
        <div>
          <h2>{t.eventsByHour}</h2>
          <p className="muted card__sub">{t.chartSub}</p>
        </div>
      </div>
      <div className="trends__body">
        <div>
          <svg className="chart" viewBox="0 0 600 220" preserveAspectRatio="none" role="img" aria-label={t.chartAria}>
            {bars.map((bar, index) => (
              <rect key={`t${hours[index]?.start ?? index}`} className="chart__track" x={bar.x} y={0} width={bar.w} height={220} />
            ))}
            {previousBars.map((bar, index) => (
              <rect
                key={`p${hours[index]?.start ?? index}`}
                className="chart__bar chart__bar--previous"
                x={bar.x}
                y={bar.y}
                width={bar.w}
                height={bar.h}
              />
            ))}
            {bars.map((bar, index) => {
              const hour = hours[index];
              return (
                <rect
                  key={hour?.start ?? index}
                  className="chart__bar"
                  x={bar.x + bar.w * 0.2}
                  y={bar.y}
                  width={bar.w * 0.6}
                  height={bar.h}
                >
                  <title>
                    {t.barTitle(
                      labelFor(hour?.start ?? ''),
                      formatMetricValue(hour?.current ?? 0),
                      formatMetricValue(hour?.previous ?? 0),
                    )}
                  </title>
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
