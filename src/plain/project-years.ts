import type { ResolvedProject } from '../content/snapshot/build-snapshot';

export function projectYears(
  project: Pick<ResolvedProject, 'started_on' | 'ended_on'>,
): string {
  const startYear = project.started_on.slice(0, 4);
  if (!project.ended_on) {
    return startYear;
  }
  const endYear = project.ended_on.slice(0, 4);
  return startYear === endYear ? startYear : `${startYear}–${endYear}`;
}