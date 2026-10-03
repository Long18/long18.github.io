import '../styles/project-page.css';

import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { PlainLayout } from './plain-layout';
import { ProjectBackLink } from './project/project-back-link';
import { ProjectClosingLinks } from './project/project-closing-links';
import { findPublishedProject } from './project/project-data';
import { createFigureCounter } from './project/project-figure-counter';
import { ProjectHeroFrame } from './project/project-hero-frame';
import { ProjectIntro } from './project/project-intro';
import { ProjectSectionChips } from './project/project-section-chips';
import { ProjectSectionRail } from './project/project-section-rail';
import { ProjectSections } from './project/project-sections';
import { ProjectMediaViewer } from './project/project-media-viewer';
import { ProjectTitleBlock } from './project/project-title-block';
import {
  DEFAULT_WORKS_STATE,
  parseWorksQuery,
  type WorksIndexState,
} from './works/works-query';

export type ProjectPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  slug: string;
  search?: string;
  worksState?: WorksIndexState;
};

function resolveWorksState(props: ProjectPageProps): WorksIndexState {
  if (props.worksState) {
    return props.worksState;
  }
  if (props.search) {
    return parseWorksQuery(props.search);
  }
  return DEFAULT_WORKS_STATE;
}

function sectionsForChips(
  project: NonNullable<ReturnType<typeof findPublishedProject>>,
  locale: Locale,
) {
  const withBlocks = project.sections.filter((s) => s.blocks.length > 0);
  if (withBlocks.length > 0) {
    return withBlocks;
  }
  if (project.sections.length === 0) {
    return [
      {
        id: 'project-story-fallback',
        project_id: project.id,
        slug: 'the-story',
        title: t(locale, 'plain.project.story.title'),
        sort: 0,
        blocks: [],
      },
    ];
  }
  return [];
}

export function ProjectPage({ locale, snapshot, slug, ...rest }: ProjectPageProps) {
  const worksState = resolveWorksState({ locale, snapshot, slug, ...rest });
  const project = findPublishedProject(snapshot, slug);

  if (project === undefined) {
    return (
      <PlainLayout locale={locale} pageId="project" snapshot={snapshot} projectSlug={slug}>
        <p>{t(locale, 'plain.comingSoon')}</p>
      </PlainLayout>
    );
  }

  const counter = createFigureCounter();
  const chipSections = sectionsForChips(project, locale);

  return (
    <PlainLayout
      locale={locale}
      pageId="project"
      snapshot={snapshot}
      projectSlug={slug}
    >
      <div className="project-page">
        <ProjectBackLink locale={locale} worksState={worksState} />
        <ProjectTitleBlock locale={locale} snapshot={snapshot} project={project} />
        <ProjectSectionChips locale={locale} sections={chipSections} />
        <ProjectHeroFrame locale={locale} hero={project.hero} />
        <ProjectIntro locale={locale} project={project} />
        <ProjectSections locale={locale} sections={project.sections} counter={counter} />
        <ProjectClosingLinks
          locale={locale}
          snapshot={snapshot}
          project={project}
          worksState={worksState}
        />
        <ProjectSectionRail locale={locale} sections={chipSections} />
        <ProjectMediaViewer locale={locale} />
      </div>
    </PlainLayout>
  );
}