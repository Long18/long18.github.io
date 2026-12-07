import type { CSSProperties } from 'react';

import { formatMetricValue, rankBarWidth, type RankRow } from '../insights-helpers';
import { insightsText } from '../insights-text';

type TrafficRankListProps = {
  rows: RankRow[];
};

export function TrafficRankList({ rows }: TrafficRankListProps) {
  if (rows.length === 0) {
    return <p className="muted">{insightsText.emptyRank}</p>;
  }
  const max = Math.max(...rows.map((row) => row.value), 0);
  return (
    <ol className="rank">
      {rows.map((row) => (
        <li key={row.key}>
          <span title={row.key}>{row.key}</span>
          <span
            className="rank__bar"
            style={{ '--w': rankBarWidth(row.value, max) } as CSSProperties}
          />
          <b>{formatMetricValue(row.value)}</b>
        </li>
      ))}
    </ol>
  );
}
