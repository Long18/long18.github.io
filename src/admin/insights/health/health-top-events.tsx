import type { CSSProperties } from 'react';

import { rankBarWidth, type RankRow } from '../insights-helpers';
import { healthText as t } from './health-text';

type HealthTopEventsProps = {
  rows: RankRow[];
};

export function HealthTopEvents({ rows }: HealthTopEventsProps) {
  const max = rows[0]?.value ?? 0;
  return (
    <section className="card mini">
      <div className="card__head">
        <h2>{t.topEvents}</h2>
      </div>
      <div className="card__body">
        {rows.length === 0 ? (
          <p className="muted">{t.emptyRank}</p>
        ) : (
          <ol className="rank">
            {rows.map((row) => (
              <li key={row.key}>
                <span title={row.key}>{row.key}</span>
                <span
                  className="rank__bar"
                  style={{ '--w': rankBarWidth(row.value, max) } as CSSProperties}
                />
                <b>{row.value}</b>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}