import { renderToString } from 'react-dom/server';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

function renderAdminView(view: ReactElement) {
  return renderToString(<MemoryRouter>{view}</MemoryRouter>);
}

import { adminText } from '../../../src/admin/admin-text';
import type { ComingSoonItem } from '../../../src/admin/overview/coming-soon';
import { ComingSoonView } from '../../../src/admin/overview/coming-soon-view';
import type { OverviewCounts } from '../../../src/admin/overview/overview-counts';
import { OverviewContentView } from '../../../src/admin/overview/overview-content-view';
import { OverviewCountsView } from '../../../src/admin/overview/overview-counts-view';
import { PublishSiteView } from '../../../src/admin/overview/publish-site-view';
import { formatRequestedAt, type PublishUiState } from '../../../src/admin/overview/publish-site';

const counts: OverviewCounts = {
  projectsPublished: 2,
  projectsTotal: 5,
  categories: 4,
  experience: 3,
  skills: 10,
  siteTextKeys: 12,
};

const comingSoon: ComingSoonItem[] = [
  {
    id: 'p1',
    table: 'project',
    title: 'Demo',
    fields: ['summary', 'links'],
    editHref: '/admin/projects?tab=projects',
  },
];

describe('overview views', () => {
  it('renders five count cards with published / total projects', () => {
    const html = renderAdminView(<OverviewCountsView counts={counts} />);
    expect(html).toContain(adminText.overview.counts.projects);
    expect(html).toContain(adminText.overview.projectsValue(2, 5));
    expect(html).toContain(adminText.overview.counts.siteText);
  });

  it('shows coming soon empty state', () => {
    const html = renderAdminView(<ComingSoonView items={[]} />);
    expect(html).toContain(adminText.overview.comingSoonEmpty);
  });

  it('lists coming soon fields and edit link', () => {
    const html = renderAdminView(<ComingSoonView items={comingSoon} />);
    expect(html).toContain('summary');
    expect(html).toContain('/admin/projects?tab=projects');
    expect(html).toContain(adminText.overview.edit);
  });

  it('renders publish idle state', () => {
    const html = renderToString(
      <PublishSiteView state={{ kind: 'idle' }} onPublish={() => {}} />,
    );
    expect(html).toContain(adminText.overview.publishButton);
    expect(html).toContain(adminText.overview.publishNote);
  });

  it('renders publish pending state', () => {
    const html = renderToString(
      <PublishSiteView state={{ kind: 'pending' }} onPublish={() => {}} />,
    );
    expect(html).toContain(adminText.overview.publishPending);
    expect(html).toContain('disabled');
  });

  it('renders publish done state', () => {
    const state: PublishUiState = { kind: 'done', requestedAt: '2026-11-22T14:30:00.000Z' };
    const html = renderToString(<PublishSiteView state={state} onPublish={() => {}} />);
    expect(html).toContain(adminText.overview.buildRequestedAt(formatRequestedAt(state.requestedAt)));
  });

  it('renders publish error state', () => {
    const message = adminText.overview.publishOwnerOnly;
    const html = renderToString(
      <PublishSiteView state={{ kind: 'error', message }} onPublish={() => {}} />,
    );
    expect(html).toContain(message);
  });

  it('renders overview content loading', () => {
    const html = renderToString(
      <OverviewContentView
        loading
        error={false}
        counts={counts}
        comingSoon={[]}
        publishState={{ kind: 'idle' }}
        onPublish={() => {}}
      />,
    );
    expect(html).toContain(adminText.overview.loading);
  });
});