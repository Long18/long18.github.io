import { stageCopy } from '../content/stage-copy';
import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { PlainContact } from './plain-contact';
import type { PlainPage } from './plain-page-list';
import { PlainPageFrame } from './plain-page-frame';
import { PlainStats } from './plain-stats';
import { ProjectPage } from './project-page';
import { ProjectsIndexPage } from './projects-index-page';

export function PlainDocument({
  page,
  snapshot,
  search,
}: {
  page: PlainPage;
  snapshot: ContentSnapshot;
  search?: string;
}) {
  if (page.routeId === 'projects') {
    return <ProjectsIndexPage page={page} snapshot={snapshot} search={search} />;
  }
  if (page.routeId === 'project') {
    return <ProjectPage page={page} snapshot={snapshot} />;
  }
  if (page.routeId === 'versions') {
    return (
      <PlainPageFrame title={stageCopy(snapshot, page.locale, 'explore')['archive-tile']} page={page}>
        <ul>
          <li><a href="/archive/v1/">v1</a></li>
          <li><a href="/archive/v2/">v2</a></li>
          <li><a href="/archive/v3/">v3</a></li>
        </ul>
      </PlainPageFrame>
    );
  }
  const player = stageCopy(snapshot, page.locale, 'player');
  return (
    <PlainPageFrame title={snapshot.profile.full_name} page={page}>
      <p>{player.headline}</p>
      <p>{player.subtitle}</p>
      <p>{snapshot.profile.role}. {snapshot.profile.location}</p>
      <p>{player.statement || snapshot.profile.statement}</p>
      <PlainStats snapshot={snapshot} locale={page.locale} />
      <PlainContact profile={snapshot.profile} locale={page.locale} />
      <ul>
        {snapshot.experience.map((row) => (
          <li key={row.id}>{row.company} · {row.role}. {row.summary}</li>
        ))}
      </ul>
    </PlainPageFrame>
  );
}
