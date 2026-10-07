import type { ResolvedExperience } from '../../../content/snapshot/build-snapshot';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { stageRefs } from '../../../content/stage-copy';

export function formatExperienceYears(
  row: Pick<ResolvedExperience, 'started_on' | 'ended_on'>,
  presentLabel: string,
): string {
  const start = row.started_on.slice(0, 4);
  if (!row.ended_on) return `${start} – ${presentLabel}`;
  const end = row.ended_on.slice(0, 4);
  return start === end ? start : `${start} – ${end}`;
}

function presentLabelFromSnapshot(snapshot: ContentSnapshot): string {
  const subtitle = snapshot.siteText['stage.timeline.subtitle'] ?? '';
  const token = subtitle.trim().split(/\s+/).pop();
  return token && token.length <= 12 ? token : 'now';
}

export function timelineExperienceYears(snapshot: ContentSnapshot): string[] {
  const byId = new Map(snapshot.experience.map((row) => [row.id, row]));
  const present = presentLabelFromSnapshot(snapshot);
  const refs = stageRefs(snapshot, 'timeline', 'entries');
  const labels: string[] = [];
  for (const ref of refs) {
    if (ref.ref_table !== 'experience') continue;
    const row = byId.get(ref.ref_id);
    if (row) labels.push(formatExperienceYears(row, present));
  }
  return labels;
}