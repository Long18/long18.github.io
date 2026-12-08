import type { ComponentProps, ReactNode } from 'react';

import { RankList } from './rank-list';

type RankCardProps = ComponentProps<typeof RankList> & {
  title: string;
  sub?: string;
  action?: ReactNode;
};

/** A ranked breakdown in its own card, with an optional link in the head. */
export function RankCard({ title, sub, action, ...list }: RankCardProps) {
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
        <RankList {...list} />
      </div>
    </section>
  );
}
