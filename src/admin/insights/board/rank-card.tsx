import type { ReactNode } from 'react';

import type { RankRow } from '../insights-helpers';
import { RankList } from './rank-list';

type RankCardProps = {
  title: string;
  sub?: string;
  rows: RankRow[];
  empty: string;
  limit?: number;
  total?: number;
  action?: ReactNode;
};

/** A ranked breakdown in its own card, with an optional link in the head. */
export function RankCard({ title, sub, rows, empty, limit, total, action }: RankCardProps) {
  return (
    <section className="card rank-card">
      <div className="card__head">
        <div>
          <h2>{title}</h2>
          {sub ? <p className="muted card__sub">{sub}</p> : null}
        </div>
        {action}
      </div>
      <div className="card__body">
        <RankList rows={rows} empty={empty} limit={limit} total={total} />
      </div>
    </section>
  );
}
