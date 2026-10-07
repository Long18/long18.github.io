import type { ExperienceRow, ProfileRow, ProjectRow, SiteTextRow } from '../../content/schema';

import type { EditedSinceRow } from './edited-since';
import { readUpdatedAt } from './edited-since';

type Timestamped = { updated_at?: string | null };

export function buildEditedSinceCandidates(input: {
  projects: ProjectRow[];
  profile: ProfileRow[];
  experience: ExperienceRow[];
  siteText: SiteTextRow[];
  coverById: Map<string, string>;
}): EditedSinceRow[] {
  const rows: EditedSinceRow[] = [];
  for (const project of input.projects) {
    const updatedAt = readUpdatedAt(project as Timestamped);
    if (!updatedAt) continue;
    rows.push({
      id: project.id,
      name: project.title,
      kind: 'project',
      updatedAt,
      editHref: '/admin/projects?tab=projects',
      coverUrl: input.coverById.get(project.id),
    });
  }
  for (const row of input.profile) {
    const updatedAt = readUpdatedAt(row as Timestamped);
    if (!updatedAt) continue;
    rows.push({
      id: row.id,
      name: row.display_name,
      kind: 'about · profile',
      updatedAt,
      editHref: '/admin/about?tab=profile',
      avatarLetter: row.display_name.trim().charAt(0).toUpperCase() || '·',
    });
  }
  for (const row of input.experience) {
    const updatedAt = readUpdatedAt(row as Timestamped);
    if (!updatedAt) continue;
    rows.push({
      id: row.id,
      name: `Experience · ${row.company}`,
      kind: 'about · experience',
      updatedAt,
      editHref: '/admin/about?tab=experience',
      avatarLetter: row.company.trim().charAt(0).toUpperCase() || 'E',
    });
  }
  for (const row of input.siteText) {
    const updatedAt = readUpdatedAt(row as Timestamped);
    if (!updatedAt) continue;
    rows.push({
      id: row.key,
      name: 'Site text',
      kind: row.key,
      updatedAt,
      editHref: '/admin/story?tab=site-text',
      avatarLetter: 'T',
    });
  }
  return rows;
}