import '../../styles/skeleton.css';

import type { ComponentProps } from 'react';

import { cn } from '../../lib/utils';

/** One placeholder block. Decorative: the enclosing SkeletonRegion carries the label. */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return <div aria-hidden="true" className={cn('skeleton', className)} {...props} />;
}
