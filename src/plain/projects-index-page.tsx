import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { projectYears } from './project-years';
import { PlainLayout } from './plain-layout';
import { routePath } from './routes';

export type ProjectsIndexPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

const linkClass =
  'underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

export function ProjectsIndexPage({ locale, snapshot }: ProjectsIndexPageProps) {
  const published = snapshot.projects.filter((p) => p.published);
  const categories = snapshot.categories
    .filter((c) => c.published)
    .sort((a, b) => a.sort - b.sort);

  return (
    <PlainLayout locale={locale} pageId="projects" snapshot={snapshot}>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {t(locale, 'plain.projects.h1')}
      </h1>
      {categories.map((category) => {
        const items = published
          .filter((p) => p.category_id === category.id)
          .sort((a, b) => a.sort - b.sort);
        if (items.length === 0) {
          return null;
        }
        return (
          <section key={category.id} className="mt-10" aria-labelledby={`cat-${category.id}`}>
            <h2 id={`cat-${category.id}`} className="text-lg font-semibold">
              {category.label}
            </h2>
            <ul className="mt-3 space-y-4">
              {items.map((project) => (
                <li key={project.id}>
                  <a
                    href={routePath('project', locale, project.slug)}
                    className={`font-medium ${linkClass}`}
                  >
                    {project.title}
                  </a>
                  {project.featured ? (
                    <span className="ml-2 text-sm text-[var(--color-accent)]">
                      ({t(locale, 'plain.home.featured')})
                    </span>
                  ) : null}
                  <p className="mt-1 text-[var(--hud-fg-muted)]">{project.headline}</p>
                  <p className="text-sm text-[var(--hud-fg-muted)]">{projectYears(project)}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </PlainLayout>
  );
}