import type { CSSProperties } from 'react';

import { rankBarWidth } from '../../insights/insights-helpers';
import { visitorsText } from './visitors-text';

type VisitorsRankViewProps = {
  rows: { key: string; value: number }[];
};

export function VisitorsRankView({ rows }: VisitorsRankViewProps) {
  if (rows.length === 0) {
    return <p className="muted">{visitorsText.emptyRank}</p>;
  }
  const max = rows[0]?.value ?? 0;
  return (
    <ol className="rank">
      {rows.map((row) => (
        <li key={row.key}>
          <span>{row.key}</span>
          <span
            className="rank__bar"
            style={{ '--w': rankBarWidth(row.value, max) } as CSSProperties}
          />
          <b>{row.value}</b>
        </li>
      ))}
    </ol>
  );
}