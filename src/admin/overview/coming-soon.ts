import type { ProfileRow, ProjectLinks, ProjectRow } from '../../content/schema';
import type { I18nOptionalText, I18nText } from '../../content/schema/i18n-text';

export type ComingSoonTable = 'project' | 'profile';

function enEmpty(text: I18nText | I18nOptionalText | undefined): boolean {
  return !text?.en?.trim();
}

function linksEmpty(links: ProjectLinks): boolean {
  return (
    !links.store?.trim() &&
    !links.site?.trim() &&
    !links.source?.trim() &&
    !links.video?.trim()
  );
}

export function emptyFields(table: ComingSoonTable, row: ProjectRow | ProfileRow): string[] {
  if (table === 'project') {
    const project = row as ProjectRow;
    const fields: string[] = [];
    if (enEmpty(project.headline)) fields.push('headline');
    if (enEmpty(project.summary)) fields.push('summary');
    if (enEmpty(project.outcome)) fields.push('outcome');
    if (enEmpty(project.role)) fields.push('role');
    if (linksEmpty(project.links)) fields.push('links');
    return fields;
  }

  const profile = row as ProfileRow;
  const fields: string[] = [];
  if (!profile.resume_path?.trim() && !profile.resume_url?.trim()) {
    fields.push('résumé');
  }
  return fields;
}

export type ComingSoonItem = {
  id: string;
  table: ComingSoonTable;
  title: string;
  fields: string[];
  editHref: string;
};

export function buildComingSoonItems(
  projects: ProjectRow[],
  profiles: ProfileRow[],
): ComingSoonItem[] {
  const items: ComingSoonItem[] = [];

  for (const profile of profiles) {
    const fields = emptyFields('profile', profile);
    if (fields.length === 0) continue;
    items.push({
      id: profile.id,
      table: 'profile',
      title: profile.display_name,
      fields,
      editHref: '/admin/about?tab=profile',
    });
  }

  for (const project of projects) {
    if (!project.published) continue;
    const fields = emptyFields('project', project);
    if (fields.length === 0) continue;
    items.push({
      id: project.id,
      table: 'project',
      title: project.title,
      fields,
      editHref: '/admin/projects?tab=projects',
    });
  }

  return items;
}