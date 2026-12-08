import type { Delta } from './board-logic';
import { DeltaChip } from './delta-chip';
import './board.css';

type StatCardProps = {
  label: string;
  value: string;
  /** What the number is compared with, or what it means. */
  hint?: string;
  delta?: Delta;
};

/** One number with its label, its comparison and its change: the head of every Insights board. */
export function StatCard({ label, value, hint, delta }: StatCardProps) {
  return (
    <div className="card stat">
      <span className="stat__label">{label}</span>
      <span className="stat__value">{value}</span>
      {hint || delta ? (
        <span className="stat__foot">
          {hint ? <span className="stat__hint">{hint}</span> : null}
          {delta ? <DeltaChip delta={delta} /> : null}
        </span>
      ) : null}
    </div>
  );
}
