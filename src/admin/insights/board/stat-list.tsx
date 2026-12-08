import type { Delta } from './board-logic';
import { DeltaChip } from './delta-chip';
import './board-lists.css';

export type StatListItem = { label: string; value: string; delta?: Delta };

/** Secondary numbers in one card: label, value, change. */
export function StatList({ items }: { items: StatListItem[] }) {
  return (
    <dl className="stat-list">
      {items.map((item) => (
        <div key={item.label}>
          <dt>{item.label}</dt>
          <dd>
            <b>{item.value}</b>
            {item.delta ? <DeltaChip delta={item.delta} /> : null}
          </dd>
        </div>
      ))}
    </dl>
  );
}
