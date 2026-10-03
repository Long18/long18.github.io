import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { ProjectFormCardPanel } from '../../../src/admin/projects/project-form-card-panel';
import { ProjectFormView } from '../../../src/admin/projects/project-form-view';
import { adminText } from '../../../src/admin/admin-text';
import type { CategoryRow, ProjectRow } from '../../../src/content/schema';

const categories: CategoryRow[] = [
  { id: 'c1', slug: 'games', label: { en: 'Games' }, sort: 1, published: true },
];

const draft: ProjectRow = {
  id: 'p1',
  slug: 'x',
  title: 'Demo',
  headline: { en: 'Headline' },
  category_id: 'c1',
  engine: 'Unity',
  started_on: '2020-01-01',
  ended_on: null,
  team_size: null,
  team_note: { en: '' },
  role: { en: '' },
  summary: { en: '' },
  outcome: { en: '' },
  highlights: [],
  tech: [],
  links: { store: null, site: null, source: null, video: null },
  metrics: { downloads: { mode: 'live', sources: [] } },
  featured: false,
  published: false,
  sort: 1,
};

describe('ProjectFormView', () => {
  it('marks missing Vietnamese on headline', () => {
    const html = renderToString(
      <ProjectFormCardPanel
        draft={draft}
        errors={{}}
        publishedDisabled={false}
        publishHint={null}
        publishAside={null}
        projectId={draft.id}
        media={[]}
        onMediaState={() => {}}
        onField={() => {}}
        onPublishedChange={() => {}}
      />,
    );
    expect(html).toContain(adminText.kit.viMissing);
  });

  it('renders editor tabs', () => {
    const html = renderToString(
      <ProjectFormView
        draft={draft}
        categories={categories}
        errors={{}}
        metricsText="{}"
        metricsError={null}
        saving={false}
        publishFailures={[]}
        saveBlockedByPublish={false}
        publishedToggleDisabled={false}
        media={[]}
        sections={[]}
        blocks={[]}
        onMediaState={() => {}}
        onField={() => {}}
        onMetricsText={() => {}}
        onPublishedChange={() => {}}
        onSave={() => {}}
        onDiscard={() => {}}
        onDelete={() => {}}
      />,
    );
    expect(html).toContain('Project editor');
  });
});