import type { CSSProperties, ReactNode } from 'react';

import { formatMetricValue, rankBarWidth, type RankRow } from '../insights-helpers';
import { sharePercent } from './board-logic';
import './board-lists.css';

type RankListProps = {
  rows: RankRow[];
  empty: string;
  limit?: number;
  /** The whole the rows are part of; without it no share is shown, because the RPCs send only the top 10. */
  total?: number;
  /** Makes each row a button that drills down into that key. */
  onSelect?: (key: string) => void;
  /** The key whose drill-down is on, marked as pressed. */
  selectedKey?: string;
  /** Accessible name of a row's button, e.g. "Show only linkedin". */
  selectLabel?: (key: string) => string;
};

/** Name, bar against the leader, count, and share of `total` when the caller knows it. */
export function RankList({ rows, empty, limit = 8, total, onSelect, selectedKey, selectLabel }: RankListProps) {
  const shown = rows.slice(0, limit);
  if (shown.length === 0) return <p className="muted">{empty}</p>;
  const max = Math.max(0, ...shown.map((row) => row.value));

  const cells = (row: RankRow): ReactNode => (
    <>
      <span title={row.key}>{row.key}</span>
      <span className="rank__bar" style={{ '--w': rankBarWidth(row.value, max) } as CSSProperties} />
      <b>{formatMetricValue(row.value)}</b>
      {total === undefined ? null : <span className="rank__share">{sharePercent(row.value, total)}</span>}
    </>
  );

  return (
    <ol className={total === undefined ? 'rank rank--plain' : 'rank'}>
      {shown.map((row) => (
        <li key={row.key}>
          {onSelect ? (
            <button
              type="button"
              className="rank__row"
              aria-pressed={row.key === selectedKey}
              aria-label={selectLabel?.(row.key)}
              onClick={() => onSelect(row.key)}
            >
              {cells(row)}
            </button>
          ) : (
            <span className="rank__row">{cells(row)}</span>
          )}
        </li>
      ))}
    </ol>
  );
}
