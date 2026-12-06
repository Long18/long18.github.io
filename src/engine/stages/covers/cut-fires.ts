import { SEGMENTS } from '@long18/engine-core/segments';
import { coverLeaving } from '@long18/engine-core/covers/cover-kind';

/** True when the stage changed and core hands over with `cut` when leaving the previous stage. */
export function cutFires(prevIndex: number | null, nextIndex: number): boolean {
  return prevIndex !== null && prevIndex !== nextIndex && coverLeaving(SEGMENTS, prevIndex) === 'cut';
}
