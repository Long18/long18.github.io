import type { CSSProperties } from 'react';

import { formatMetricValue, rankBarWidth, type RankRow } from '../insights-helpers';
import { sharePercent } from './board-logic';
import './board-lists.css';

type RankListProps = {
  rows: RankRow[];
  empty: string;
  limit?: number;
  /** The whole the rows are part of; without it no share is shown, because the RPCs send only the top 10. */
  total?: number;
};

/** Name, bar against the leader, count, and share of `total` when the caller knows it. */
export function RankList({ rows, empty, limit = 8, total }: RankListProps) {
  const shown = rows.slice(0, limit);
  if (shown.length === 0) return <p className="muted">{empty}</p>;
  const max = Math.max(0, ...shown.map((row) => row.value));

  return (
    <ol className={total === undefined ? 'rank rank--plain' : 'rank'}>
      {shown.map((row) => (
        <li key={row.key}>
          <span title={row.key}>{row.key}</span>
          <span className="rank__bar" style={{ '--w': rankBarWidth(row.value, max) } as CSSProperties} />
          <b>{formatMetricValue(row.value)}</b>
          {total === undefined ? null : <span className="rank__share">{sharePercent(row.value, total)}</span>}
        </li>
      ))}
    </ol>
  );
}
