import type { CSSProperties } from 'react';

import { formatMetricValue, type RankRow } from '../insights-helpers';
import { foldRows, sharePercent, sumValues } from './board-logic';
import './board-lists.css';

type ShareBarProps = {
  rows: RankRow[];
  otherLabel: string;
  empty: string;
};

/** One stacked bar and its legend: how a whole splits, at a glance. */
// shortcut: the whole is the rows' sum, right while a split has at most 10 keys (devices); pass a total if one can exceed the RPC's top 10.
export function ShareBar({ rows, otherLabel, empty }: ShareBarProps) {
  const total = sumValues(rows);
  if (total <= 0) return <p className="muted">{empty}</p>;
  const parts = foldRows(rows, otherLabel);

  return (
    <div className="share">
      <div className="share__bar" aria-hidden="true">
        {parts.map((part, index) => (
          <span
            key={part.key}
            className="share__seg"
            data-i={index}
            style={{ '--w': `${(part.value / total) * 100}%` } as CSSProperties}
          />
        ))}
      </div>
      <ul className="share__legend">
        {parts.map((part, index) => (
          <li key={part.key}>
            <i className="share__dot" data-i={index} aria-hidden="true" />
            <span>{part.key}</span>
            <b>{sharePercent(part.value, total)}</b>
            <span className="muted">{formatMetricValue(part.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
