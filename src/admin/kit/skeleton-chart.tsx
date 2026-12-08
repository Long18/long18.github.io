import { Skeleton } from '../../components/ui/skeleton';
import { SkeletonRegion } from '../../components/ui/skeleton-region';

/** A chart card: a title line and a plot block, standing in for a time chart or a list of ranks. */
export function SkeletonChart({ label }: { label?: string }) {
  const chart = (
    <section className="card" aria-hidden="true">
      <div className="card__head">
        <Skeleton className="skeleton-title" />
      </div>
      <div className="card__body">
        <Skeleton className="skeleton-chart" />
      </div>
    </section>
  );
  return label ? <SkeletonRegion label={label}>{chart}</SkeletonRegion> : chart;
}
