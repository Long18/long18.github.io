import type { ReactNode } from 'react';

import { cn } from '../../lib/utils';

/** Wraps placeholder blocks in a polite status region; `label` is the loading text from content. */
export function SkeletonRegion({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-busy="true" className={cn('skeleton-region', className)}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
