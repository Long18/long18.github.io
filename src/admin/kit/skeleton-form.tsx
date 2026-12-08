import { Skeleton } from '../../components/ui/skeleton';
import { SkeletonRegion } from '../../components/ui/skeleton-region';

/** A card with a title and stacked label-and-input rows, standing in for an editor or settings form. */
export function SkeletonForm({ label, fields = 4 }: { label?: string; fields?: number }) {
  const form = (
    <section className="card" aria-hidden="true">
      <div className="card__head">
        <Skeleton className="skeleton-title" />
      </div>
      <div className="card__body skeleton-stack">
        {Array.from({ length: fields }, (_, index) => (
          <div key={index} className="skeleton-field">
            <Skeleton className="skeleton-label" />
            <Skeleton className="skeleton-input" />
          </div>
        ))}
      </div>
    </section>
  );
  return label ? <SkeletonRegion label={label}>{form}</SkeletonRegion> : form;
}
