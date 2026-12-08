import { Skeleton } from '../../components/ui/skeleton';
import { SkeletonRegion } from '../../components/ui/skeleton-region';

const WIDTHS = ['72%', '48%', '60%', '36%', '80%'];

/** Placeholder rows shaped like a resource table. Pass `label` only when it is the sole loading region. */
export function SkeletonTable({
  label,
  columns = 4,
  rows = 6,
}: {
  label?: string;
  columns?: number;
  rows?: number;
}) {
  const table = (
    <table className="table" aria-hidden="true">
      <thead>
        <tr>
          {Array.from({ length: columns }, (_, col) => (
            <th key={col}>
              <Skeleton className="skeleton-label" />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: rows }, (_, row) => (
          <tr key={row}>
            {Array.from({ length: columns }, (_, col) => (
              <td key={col}>
                <Skeleton className="skeleton-cell" style={{ width: WIDTHS[(row + col) % WIDTHS.length] }} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
  return label ? <SkeletonRegion label={label}>{table}</SkeletonRegion> : table;
}
