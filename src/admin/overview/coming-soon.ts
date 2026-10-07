import type { ProfileRow, ProjectLinks, ProjectRow } from '../../content/schema';
import type { I18nOptionalText, I18nText } from '../../content/schema/i18n-text';

export type ComingSoonTable = 'project' | 'profile';

function enEmpty(text: I18nText | I18nOptionalText | undefined): boolean {
  return !text?.en?.trim();
}

function linkFields(links: ProjectLinks): string[] {
  const fields: string[] = [];
  if (!links.store?.trim()) fields.push('App Store link');
  if (!links.site?.trim()) fields.push('site');
  if (!links.source?.trim()) fields.push('source');
  if (!links.video?.trim()) fields.push('video');
  return fields;
}

export function emptyFields(table: ComingSoonTable, row: ProjectRow | ProfileRow): string[] {
  if (table === 'project') {
    const project = row as ProjectRow;
    const fields: string[] = [];
    if (enEmpty(project.role)) fields.push('role');
    if (enEmpty(project.summary)) fields.push('sections');
    if (enEmpty(project.outcome)) fields.push('result');
    if (enEmpty(project.headline)) fields.push('headline');
    fields.push(...linkFields(project.links));
    return fields;
  }

  const profile = row as ProfileRow;
  if (!profile.resume_path?.trim() && !profile.resume_url?.trim()) {
    return ['résumé'];
  }
  return [];
}

export type ComingSoonItem = {
  id: string;
  table: ComingSoonTable;
  title: string;
  kind: string;
  fields: string[];
  editHref: string;
  coverUrl?: string;
  avatarPath?: string | null;
};

export function displayFieldBadges(fields: string[], collapseOver = 4): string[] {
  if (fields.length <= collapseOver) return fields;
  return [`${fields.length} empty`];
}

export function buildComingSoonItems(
  projects: ProjectRow[],
  profiles: ProfileRow[],
  coverById: Map<string, string> = new Map(),
): ComingSoonItem[] {
  const items: ComingSoonItem[] = [];

  for (const profile of profiles) {
    const fields = emptyFields('profile', profile);
    if (fields.length === 0) continue;
    items.push({
      id: profile.id,
      table: 'profile',
      title: profile.display_name,
      kind: 'about · profile',
      fields,
      editHref: '/admin/about?tab=profile',
      avatarPath: profile.avatar_path,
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
      kind: 'project',
      fields,
      editHref: '/admin/projects?tab=projects',
      coverUrl: coverById.get(project.id),
    });
  }

  return items.sort((a, b) => b.fields.length - a.fields.length || a.title.localeCompare(b.title));
}