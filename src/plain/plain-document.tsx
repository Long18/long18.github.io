import type { ContentSnapshot } from '../content/snapshot/snapshot-types';
import { AboutPage } from './about/about-page';
import { MePage } from './me-page';
import type { PlainPage } from './plain-page-list';
import { PrivacyPage } from './privacy-page';
import { ProjectPage } from './project-page';
import { ProjectsIndexPage } from './projects-index-page';
import { SignInPage } from './sign-in-page';
import { VersionsPage } from './versions-page';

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
  if (page.routeId === 'privacy') {
    return <PrivacyPage page={page} snapshot={snapshot} />;
  }
  if (page.routeId === 'me') {
    return <MePage page={page} snapshot={snapshot} />;
  }
  if (page.routeId === 'sign-in') {
    return <SignInPage page={page} snapshot={snapshot} />;
  }
  if (page.routeId === 'versions') {
    return <VersionsPage page={page} snapshot={snapshot} />;
  }
  return <AboutPage page={page} snapshot={snapshot} />;
}
