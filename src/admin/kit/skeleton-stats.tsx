import { Skeleton } from '../../components/ui/skeleton';
import { SkeletonRegion } from '../../components/ui/skeleton-region';

/** A row of stat cards, each a label and a large number, as on the Overview and Insights boards. */
export function SkeletonStats({ label, count = 4 }: { label?: string; count?: number }) {
  const stats = (
    <div
      className="skeleton-stack"
      aria-hidden="true"
      style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="card card__body skeleton-field">
          <Skeleton className="skeleton-label" />
          <Skeleton className="skeleton-kpi" />
        </div>
      ))}
    </div>
  );
  return label ? <SkeletonRegion label={label}>{stats}</SkeletonRegion> : stats;
}
