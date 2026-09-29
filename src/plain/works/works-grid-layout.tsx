import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { projectYears } from '../project-years';
import { routePath } from '../routes';

import { categoryLabel, formatProjectNumber } from './works-data';
import { WorksCover } from './works-cover';

export type WorksGridLayoutProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  projects: ResolvedProject[];
};

export function WorksGridLayout({ locale, snapshot, projects }: WorksGridLayoutProps) {
  return (
    <section className="works-grid mt-8" aria-label={t(locale, 'plain.works.grid.aria')}>
      <ul className="works-grid__list grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <li key={project.id}>
            <WorksGridCard locale={locale} snapshot={snapshot} project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}

type WorksGridCardProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  project: ResolvedProject;
};

function WorksGridCard({ locale, snapshot, project }: WorksGridCardProps) {
  const href = routePath('project', locale, project.slug);
  return (
    <article className="works-grid__card flex h-full min-h-44 flex-col rounded-xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-3">
      <p className="text-xs font-semibold text-[var(--color-accent)]">
        {formatProjectNumber(project.sort)}
      </p>
      <WorksCover
        cover={project.cover}
        title={project.title}
        className="works-grid__preview mt-2"
      />
      <h2 className="mt-2 truncate text-sm font-semibold" title={project.title}>
        {project.title}
      </h2>
      <p className="line-clamp-2 flex-1 text-xs text-[var(--hud-fg-muted)]">
        {project.headline}
      </p>
      <footer className="mt-3 space-y-2 text-xs text-[var(--hud-fg-muted)]">
        <p className="truncate">
          {categoryLabel(snapshot, project.category_id)} · {projectYears(project)}
        </p>
        <details className="works-grid__quick">
          <summary className="min-h-11 cursor-pointer list-none underline underline-offset-2">
            {t(locale, 'plain.works.quickLook.open').replace('{title}', project.title)}
          </summary>
          <div className="works-grid__quick-panel mt-2 rounded-lg border border-[var(--hud-border)] p-2 text-sm">
            {project.summary.trim() ? <p>{project.summary}</p> : null}
            <p className="mt-2">
              {t(locale, 'plain.projects.role')}: {project.role || t(locale, 'plain.comingSoon')}
            </p>
          </div>
        </details>
        <a href={href} className="works-grid__open inline-flex min-h-11 items-center underline underline-offset-2">
          {t(locale, 'plain.works.openProject')}
        </a>
      </footer>
    </article>
  );
}