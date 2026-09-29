import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import type { WorksIndexState } from '../works/works-query';
import { nextPublishedProject } from './project-data';
import { ProjectBackLink } from './project-back-link';
import { ProjectNextLink } from './project-next-link';

export type ProjectClosingLinksProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  project: ResolvedProject;
  worksState: WorksIndexState;
};

export function ProjectClosingLinks({
  locale,
  snapshot,
  project,
  worksState,
}: ProjectClosingLinksProps) {
  const next = nextPublishedProject(snapshot, project);
  return (
    <footer className="project-page__closing">
      {next ? <ProjectNextLink locale={locale} next={next} /> : null}
      <ProjectBackLink locale={locale} worksState={worksState} />
    </footer>
  );
}