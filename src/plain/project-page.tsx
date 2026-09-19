import type { ContentSnapshot, ResolvedProject } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { PlainOptionalText } from './plain-optional-text';
import { ProjectLinks } from './project-links';
import { projectYears } from './project-years';
import { PlainLayout } from './plain-layout';
import { routePath } from './routes';

export type ProjectPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  slug: string;
};

const backLinkClass =
  'text-sm underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]';

function findProject(
  snapshot: ContentSnapshot,
  slug: string,
): ResolvedProject | undefined {
  return snapshot.projects.find((p) => p.published && p.slug === slug);
}

function categoryLabel(snapshot: ContentSnapshot, categoryId: string): string {
  return snapshot.categories.find((c) => c.id === categoryId)?.label ?? categoryId;
}

function teamLine(project: ResolvedProject): string {
  const size =
    project.team_size === null ? '' : String(project.team_size);
  const note = project.team_note.trim();
  if (size && note) {
    return `${size} — ${note}`;
  }
  return size || note;
}

export function ProjectPage({ locale, snapshot, slug }: ProjectPageProps) {
  const project = findProject(snapshot, slug);
  if (project === undefined) {
    return (
      <PlainLayout locale={locale} pageId="project" snapshot={snapshot} projectSlug={slug}>
        <p>{t(locale, 'plain.comingSoon')}</p>
      </PlainLayout>
    );
  }

  const facts: { labelKey: Parameters<typeof t>[1]; value: string; optional?: boolean }[] = [
    { labelKey: 'plain.projects.category', value: categoryLabel(snapshot, project.category_id) },
    { labelKey: 'plain.projects.engine', value: project.engine },
    { labelKey: 'plain.projects.team', value: teamLine(project), optional: true },
    { labelKey: 'plain.projects.role', value: project.role, optional: true },
    { labelKey: 'plain.projects.outcome', value: project.outcome, optional: true },
  ];

  return (
    <PlainLayout
      locale={locale}
      pageId="project"
      snapshot={snapshot}
      projectSlug={slug}
    >
      <p className="mb-6">
        <a href={routePath('projects', locale)} className={backLinkClass}>
          {t(locale, 'plain.projects.back')}
        </a>
      </p>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {project.title}
      </h1>
      <p className="mt-2 text-lg text-[var(--hud-fg-muted)]">{project.headline}</p>
      <p className="mt-1 text-sm text-[var(--hud-fg-muted)]">{projectYears(project)}</p>
      <p className="mt-4 max-w-prose leading-relaxed">
        <PlainOptionalText locale={locale} value={project.summary} />
      </p>
      <dl className="mt-8 space-y-3">
        {facts.map(({ labelKey, value, optional }) => (
          <div key={labelKey}>
            <dt className="text-sm font-medium text-[var(--hud-fg-muted)]">
              {t(locale, labelKey)}
            </dt>
            <dd className="mt-1">
              {optional ? (
                <PlainOptionalText locale={locale} value={value} />
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
      {project.highlights.length > 0 ? (
        <section className="mt-10" aria-labelledby="project-highlights">
          <h2 id="project-highlights" className="text-lg font-semibold">
            {t(locale, 'plain.projects.highlights')}
          </h2>
          <ul className="mt-3 space-y-3">
            {project.highlights.map((item, index) => (
              <li key={`${item.title}-${index}`}>
                <p className="font-medium">{item.title}</p>
                <p className="mt-1 text-[var(--hud-fg-muted)]">
                  <PlainOptionalText locale={locale} value={item.text} />
                </p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {project.tech.length > 0 ? (
        <p className="mt-8 text-sm text-[var(--hud-fg-muted)]">
          {project.tech.join(' · ')}
        </p>
      ) : null}
      <section className="mt-10" aria-labelledby="project-links">
        <h2 id="project-links" className="text-lg font-semibold">
          {t(locale, 'plain.projects.links')}
        </h2>
        <ProjectLinks locale={locale} project={project} />
      </section>
    </PlainLayout>
  );
}