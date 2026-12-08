import { useState, type KeyboardEvent, type MouseEvent } from 'react';

import { axisIndexes, chartScale } from './chart-logic';
import './board-columns.css';

export type ChartColumn = {
  key: string;
  /** Short label under the axis and in the readout, e.g. "Dec 8". */
  label: string;
  /** Null: nothing to show yet (a week still running), not zero. */
  value: number | null;
  /** The same slot in the period before, drawn in grey behind. */
  previous?: number | null;
};

type ColumnChartProps = {
  columns: ChartColumn[];
  ariaLabel: string;
  /** The line above the chart when no column is pointed at. */
  summary: string;
  /** The line above the chart for the column pointed at or focused. */
  describe: (column: ChartColumn) => string;
  /** How a tick or a value reads, e.g. "40%". */
  format?: (value: number) => string;
  /** Text under the last column, e.g. "Today". */
  lastLabel?: string;
};

const W = 600;
const H = 200;
const MIN_BAR = 2;

/**
 * One column per day (or cohort) on a faint track, so an empty day still has its place: on a quiet
 * portfolio most days are small or zero and a line would hide them. Point or use the arrow keys to read one.
 */
export function ColumnChart({ columns, ariaLabel, summary, describe, format = String, lastLabel }: ColumnChartProps) {
  const [active, setActive] = useState<number | null>(null);
  const n = Math.max(1, columns.length);
  const { max, ticks } = chartScale(Math.max(0, ...columns.flatMap((c) => [c.value ?? 0, c.previous ?? 0])));
  const slot = W / n;
  // Capped widths keep a short series (five cohorts) from turning into slabs.
  const track = Math.min(slot * 0.84, 56);
  const prev = Math.min(slot * 0.72, 44);
  const bar = Math.min(slot * 0.48, 28);
  const left = (i: number, w: number) => i * slot + (slot - w) / 2;
  const y = (v: number) => H - Math.max(v > 0 ? MIN_BAR : 0, (v / max) * H);

  const pick = (event: MouseEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const index = Math.floor(((event.clientX - box.left) / box.width) * n);
    setActive(Math.min(n - 1, Math.max(0, index)));
  };
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 };
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      setActive(event.key === 'Home' ? 0 : n - 1);
    } else if (moves[event.key]) {
      event.preventDefault();
      setActive((i) => Math.min(n - 1, Math.max(0, (i ?? n - 1) + moves[event.key])));
    }
  };
  const pointed = active === null ? null : columns[active];
  const labelled = new Set(axisIndexes(columns.length));

  return (
    <div className="colchart">
      <p className="colchart__readout" aria-live="polite">
        {pointed ? describe(pointed) : summary}
      </p>
      <div className="colchart__frame">
        <div className="colchart__ticks" aria-hidden="true">
          {[...ticks].reverse().map((tick) => (
            <span key={tick}>{format(tick)}</span>
          ))}
        </div>
        <div
          className="colchart__plot"
          role="group"
          aria-label={ariaLabel}
          tabIndex={0}
          onMouseMove={pick}
          onMouseLeave={() => setActive(null)}
          onFocus={() => setActive((i) => i ?? n - 1)}
          onBlur={() => setActive(null)}
          onKeyDown={onKey}
        >
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {ticks.map((tick) => (
              <line key={tick} className="chart__grid" x1="0" x2={W} y1={y(tick)} y2={y(tick)} />
            ))}
            {columns.map((c, i) => (
              <g key={c.key} className={i === active ? 'colchart__col is-active' : 'colchart__col'}>
                <rect className="colchart__track" x={left(i, track)} y={0} width={track} height={H} />
                {c.previous ? (
                  <rect className="colchart__prev" x={left(i, prev)} y={y(c.previous)} width={prev} height={H - y(c.previous)} />
                ) : null}
                {c.value ? (
                  <rect className="colchart__bar" x={left(i, bar)} y={y(c.value)} width={bar} height={H - y(c.value)} />
                ) : null}
              </g>
            ))}
          </svg>
          <div className="colchart__axis" aria-hidden="true" style={{ gridTemplateColumns: `repeat(${n}, 1fr)` }}>
            {columns.map((c, i) =>
              labelled.has(i) ? (
                <span key={c.key} style={{ gridColumn: i + 1 }}>
                  {i === n - 1 && lastLabel ? lastLabel : c.label}
                </span>
              ) : null,
            )}
          </div>
        </div>
      </div>
      <table className="sr-only">
        <caption>{ariaLabel}</caption>
        <tbody>
          {columns.map((c) => (
            <tr key={c.key}>
              <th scope="row">{c.label}</th>
              <td>{describe(c)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
