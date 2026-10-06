import type { ReactNode } from 'react';

import { stageCopy } from '../content/stage-copy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { translate } from '../i18n/messages';
import type { PlainPage } from './plain-page-list';

function Nav({ page }: { page: PlainPage }) {
  const prefix = page.locale === 'vi' ? '/vi' : '';
  const item = (href: string, label: string) => <a href={href}>{label}</a>;
  return (
    <p className="plain__nav">
      {item('/', translate(page.locale, 'plain.experience'))}
      {item(`${prefix}/about/`, translate(page.locale, 'hud.dock.menu.about'))}
      {item(`${prefix}/projects/`, translate(page.locale, 'hud.dock.menu.projects'))}
      {item(`${prefix}/versions/`, translate(page.locale, 'hud.dock.menu.earlierVersions'))}
    </p>
  );
}

function Page({ title, page, children }: { title: string; page: PlainPage; children: ReactNode }) {
  return (
    <main id="main" className="plain">
      <Nav page={page} />
      <h1>{title}</h1>
      {children}
    </main>
  );
}

export function PlainDocument({ page, snapshot }: { page: PlainPage; snapshot: ContentSnapshot }) {
  const player = page.routeId === 'about' ? stageCopy(snapshot, page.locale, 'player') : null;
  if (page.routeId === 'projects') {
    return (
      <Page title={stageCopy(snapshot, page.locale, 'shipped').headline} page={page}>
        <ul>
          {snapshot.projects
            .filter((project) => project.published)
            .map((project) => (
              <li key={project.slug}>
                <a href={`${page.locale === 'vi' ? '/vi' : ''}/projects/${project.slug}/`}>{project.title}</a>
                <p>{project.summary}</p>
              </li>
            ))}
        </ul>
      </Page>
    );
  }
  if (page.routeId === 'project') {
    const project = snapshot.projects.find((row) => row.slug === page.slug);
    return (
      <Page title={project?.title ?? page.slug ?? ''} page={page}>
        <p>{project?.headline}</p>
        <p>{project?.summary}</p>
      </Page>
    );
  }
  if (page.routeId === 'versions') {
    return (
      <Page title={stageCopy(snapshot, page.locale, 'explore')['archive-tile']} page={page}>
        <ul>
          <li><a href="/archive/v1/">v1</a></li>
          <li><a href="/archive/v2/">v2</a></li>
          <li><a href="/archive/v3/">v3</a></li>
        </ul>
      </Page>
    );
  }
  return (
    <Page title={snapshot.profile.full_name} page={page}>
      <p>{player?.headline}</p>
      <p>{player?.subtitle}</p>
      <p>{snapshot.profile.role}. {snapshot.profile.location}</p>
      <p>{player?.statement || snapshot.profile.statement}</p>
      <ul>
        {snapshot.experience.map((row) => (
          <li key={row.id}>{row.company} · {row.role}. {row.summary}</li>
        ))}
      </ul>
    </Page>
  );
}
