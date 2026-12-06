import { oldestFirst, type TimedProject } from '@long18/engine-world/sets/explore/explore-time-road-layout';

/** The list view's order: newest first, the road read backwards (hilltop to harbour). */
export function newestFirst<T extends TimedProject>(projects: readonly T[]): T[] {
  return oldestFirst(projects).reverse();
}
