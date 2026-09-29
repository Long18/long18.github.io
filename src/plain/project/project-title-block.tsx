import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { categoryLabel } from './project-data';

export type ProjectTitleBlockProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  project: ResolvedProject;
};

export function ProjectTitleBlock({
  snapshot,
  project,
}: ProjectTitleBlockProps) {
  const kind = categoryLabel(snapshot, project.category_id);
  return (
    <header className="project-page__title-block">
      <p className="project-page__eyebrow">{project.title}</p>
      <h1 className="project-page__headline">{project.headline}</h1>
      <p className="project-page__kind">{kind}</p>
    </header>
  );
}