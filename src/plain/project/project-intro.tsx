import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { PlainOptionalText } from '../plain-optional-text';
import { ProjectLinks } from '../project-links';
import { ProjectFactsPanel } from './project-facts-panel';

export type ProjectIntroProps = {
  locale: Locale;
  project: ResolvedProject;
};

export function ProjectIntro({ locale, project }: ProjectIntroProps) {
  return (
    <div className="project-page__intro">
      <div className="project-page__intro-copy">
        <p className="project-page__lead">
          <PlainOptionalText locale={locale} value={project.summary} />
        </p>
        <ProjectLinks locale={locale} project={project} />
      </div>
      <ProjectFactsPanel locale={locale} project={project} />
    </div>
  );
}