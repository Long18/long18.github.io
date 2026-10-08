import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { stageRefs } from '../../../content/stage-copy';
import { timelineExperienceYears } from './experience-years-label';
import type { TimelineViewData } from './timeline-data';

export function timelineViewDataFromSnapshot(snapshot: ContentSnapshot): TimelineViewData {
  const refs = stageRefs(snapshot, 'timeline', 'entries');
  const years = timelineExperienceYears(snapshot);
  return {
    entryCount: Math.max(refs.length, years.length, 1),
    entryYears: years.length > 0 ? years : undefined,
  };
}