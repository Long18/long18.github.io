import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { PlainOptionalText } from '../plain-optional-text';
import { projectYears } from '../project-years';
import { routePath } from '../routes';

import { categoryLabel, formatProjectNumber } from './works-data';
import { WorksCover } from './works-cover';

export type WorksShowcaseLayoutProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  projects: ResolvedProject[];
};

const openClass =
  'inline-flex min-h-11 items-center rounded-full border border-[var(--color-accent)] bg-[var(--color-accent)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export function WorksShowcaseLayout({
  locale,
  snapshot,
  projects,
}: WorksShowcaseLayoutProps) {
  return (
    <section className="works-showcase mt-8 space-y-16" aria-label={t(locale, 'plain.works.showcase.aria')}>
      {projects.map((project) => (
        <article key={project.id} className="works-showcase__article">
          <header>
            <p className="text-sm text-[var(--hud-fg-muted)]">
              <span className="font-semibold text-[var(--color-accent)]">
                {formatProjectNumber(project.sort)}
              </span>{' '}
              {project.title}
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-2xl text-[var(--hud-fg)]">
              {project.headline}
            </h2>
            <p className="mt-2 text-sm text-[var(--hud-fg-muted)]">
              {categoryLabel(snapshot, project.category_id)} · {projectYears(project)}
            </p>
          </header>
          <div className="works-showcase__body mt-6 grid gap-6 md:grid-cols-2">
            <WorksCover cover={project.cover} title={project.title} className="works-showcase__cover" />
            <div className="flex flex-col justify-between gap-4 rounded-xl border border-[var(--hud-border)] bg-[var(--hud-surface)] p-4">
              <p className="leading-relaxed">
                <PlainOptionalText locale={locale} value={project.summary} />
              </p>
              <div className="space-y-2 text-sm text-[var(--hud-fg-muted)]">
                <p>
                  {t(locale, 'plain.projects.role')}:{' '}
                  <PlainOptionalText locale={locale} value={project.role} />
                </p>
                <p>
                  {t(locale, 'plain.projects.outcome')}:{' '}
                  <PlainOptionalText locale={locale} value={project.outcome} />
                </p>
              </div>
              <a href={routePath('project', locale, project.slug)} className={openClass}>
                {t(locale, 'plain.works.openProject')}
              </a>
            </div>
          </div>
          {project.highlights.length > 0 ? (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {project.highlights.map((item, index) => (
                <li
                  key={`${item.title}-${index}`}
                  className="rounded-lg border border-[var(--hud-border)] p-3"
                >
                  <p className="font-medium">{item.title}</p>
                  <p className="mt-1 text-sm text-[var(--hud-fg-muted)]">
                    <PlainOptionalText locale={locale} value={item.text} />
                  </p>
                </li>
              ))}
            </ul>
          ) : null}
        </article>
      ))}
    </section>
  );
}