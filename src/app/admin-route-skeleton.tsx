import { Skeleton } from '../components/ui/skeleton';

/**
 * Shown while the lazy admin chunk downloads. It is decorative (no text, so the public bundle carries no admin copy);
 * the admin's own labelled loading region takes over once the chunk mounts.
 */
export function AdminRouteSkeleton() {
  return (
    <div className="skeleton-page" aria-hidden="true">
      <Skeleton className="skeleton-bar" />
      <div className="skeleton-stack">
        <Skeleton className="skeleton-title" />
        <Skeleton className="skeleton-chart" />
      </div>
    </div>
  );
}
