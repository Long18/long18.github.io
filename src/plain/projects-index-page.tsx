import '../styles/works.css';

import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { PlainLayout } from './plain-layout';

import {
  filterWorksByCategory,
  publishedWorksProjects,
  worksCategoryChips,
} from './works/works-data';
import { WorksDeckLayout } from './works/works-deck-layout';
import { WorksGridLayout } from './works/works-grid-layout';
import {
  DEFAULT_WORKS_STATE,
  parseWorksQuery,
  type WorksIndexState,
} from './works/works-query';
import { WorksResultCount } from './works/works-result-count';
import { WorksShowcaseLayout } from './works/works-showcase-layout';
import { WorksToolbar } from './works/works-toolbar';

export type ProjectsIndexPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  /** SSR / tests: URL search string (e.g. `?layout=grid&cat=web`). */
  search?: string;
  /** Explicit state override (wins over `search`). */
  worksState?: WorksIndexState;
};

function resolveWorksState(props: ProjectsIndexPageProps): WorksIndexState {
  if (props.worksState) {
    return props.worksState;
  }
  if (props.search) {
    return parseWorksQuery(props.search);
  }
  return DEFAULT_WORKS_STATE;
}

export function ProjectsIndexPage(props: ProjectsIndexPageProps) {
  const { locale, snapshot } = props;
  const state = resolveWorksState(props);
  const allProjects = publishedWorksProjects(snapshot);
  const chips = worksCategoryChips(snapshot, allProjects);
  const filtered = filterWorksByCategory(snapshot, allProjects, state.categorySlug);

  let layoutBody;
  switch (state.layout) {
    case 'grid':
      layoutBody = (
        <WorksGridLayout locale={locale} snapshot={snapshot} projects={filtered} />
      );
      break;
    case 'deck':
      layoutBody = (
        <WorksDeckLayout
          locale={locale}
          snapshot={snapshot}
          projects={filtered}
          state={state}
        />
      );
      break;
    default:
      layoutBody = (
        <WorksShowcaseLayout locale={locale} snapshot={snapshot} projects={filtered} />
      );
  }

  return (
    <PlainLayout locale={locale} pageId="projects" snapshot={snapshot}>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {t(locale, 'plain.projects.h1')}
      </h1>
      <WorksToolbar locale={locale} state={state} chips={chips} />
      <WorksResultCount locale={locale} count={filtered.length} />
      {layoutBody}
    </PlainLayout>
  );
}