import { SEGMENTS } from '../../core/segments';
import { coverLeaving } from '../../core/covers/cover-kind';

/** True when the stage changed and core hands over with `cut` when leaving the previous stage. */
export function cutFires(prevIndex: number | null, nextIndex: number): boolean {
  return prevIndex !== null && prevIndex !== nextIndex && coverLeaving(SEGMENTS, prevIndex) === 'cut';
}
