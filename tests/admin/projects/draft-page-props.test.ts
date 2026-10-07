import { describe, expect, it } from 'vitest';

import { editorPreviewPageProps } from '../../../src/admin/projects/editor/preview/draft-page-props';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import {
  type CategoryRow,
  type ProfileRow,
  type ProjectRow,
} from '../../../src/content/schema';

function firstRow<T>(table: keyof typeof snapshotFixture): T {
  const row = snapshotFixture[table][0];
  if (!row) throw new Error(`fixture ${table} is empty`);
  return row as T;
}

describe('editorPreviewPageProps', () => {
  it('maps an unsaved draft to the plain project page', () => {
    const draft = { ...(firstRow<ProjectRow>('project')), title: 'Draft title', slug: 'draft-slug' };
    const props = editorPreviewPageProps({
      locale: 'en',
      mode: 'page',
      draft,
      projects: snapshotFixture.project as ProjectRow[],
      categories: snapshotFixture.category as CategoryRow[],
      profile: firstRow<ProfileRow>('profile'),
      pageDraft: {
        sections: snapshotFixture.project_section as never[],
        blocks: snapshotFixture.project_block as never[],
      },
      savedMedia: snapshotFixture.project_media as never[],
    });
    expect(props?.page).toEqual({
      path: '/projects/draft-slug/',
      locale: 'en',
      routeId: 'project',
      slug: 'draft-slug',
    });
    const resolved = props?.snapshot.projects.find((row) => row.id === draft.id);
    expect(resolved?.title).toBe('Draft title');
    expect(resolved?.published).toBe(true);
  });

  it('maps showcase mode to the works index search', () => {
    const draft = firstRow<ProjectRow>('project');
    const props = editorPreviewPageProps({
      locale: 'en',
      mode: 'showcase',
      draft,
      projects: snapshotFixture.project as ProjectRow[],
      categories: snapshotFixture.category as CategoryRow[],
      profile: firstRow<ProfileRow>('profile'),
      pageDraft: { sections: [], blocks: [] },
      savedMedia: snapshotFixture.project_media as never[],
    });
    expect(props?.page.routeId).toBe('projects');
    expect(props?.search).toBe('');
  });
});