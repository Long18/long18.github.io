import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { PlainLayout } from './plain-layout';
import { routePath } from './routes';

export type HomePageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

export function HomePage({ locale, snapshot }: HomePageProps) {
  const { profile } = snapshot;
  const featured = snapshot.projects.filter(
    (project) => project.published && project.featured,
  );

  return (
    <PlainLayout locale={locale} pageId="home" snapshot={snapshot}>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {profile.display_name}
      </h1>
      <p className="mt-2 text-lg text-[var(--hud-fg-muted)]">{profile.role}</p>
      <p className="mt-4 max-w-prose leading-relaxed">{profile.statement}</p>
      <p className="mt-6">
        <a
          href={`${routePath('home', locale)}?experience`}
          className="underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
        >
          {t(locale, 'plain.home.openExperience')}
        </a>
      </p>

      {featured.length > 0 ? (
        <section className="mt-10" aria-labelledby="home-featured">
          <h2 id="home-featured" className="text-lg font-semibold">
            {t(locale, 'plain.home.featured')}
          </h2>
          <ul className="mt-3 space-y-2">
            {featured.map((project) => (
              <li key={project.id}>
                <a
                  href={routePath('project', locale, project.slug)}
                  className="underline decoration-[var(--hud-line)] underline-offset-4 hover:decoration-[var(--color-accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
                >
                  {project.title}
                </a>
                {project.headline ? (
                  <span className="text-[var(--hud-fg-muted)]">
                    {' — '}
                    {project.headline}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-10" aria-labelledby="home-faq">
        <h2 id="home-faq" className="text-lg font-semibold">
          {t(locale, 'plain.faq.heading')}
        </h2>
        <details className="mt-3 rounded-md border border-[var(--hud-border)] p-4">
          <summary className="cursor-pointer font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]">
            {t(locale, 'plain.faq.experienceWontStart.q')}
          </summary>
          <p className="mt-3 text-[var(--hud-fg-muted)]">
            {t(locale, 'plain.faq.experienceWontStart.a')}
          </p>
          <ul className="mt-3 list-disc pl-5">
            <li>
              <a
                href={routePath('about', locale)}
                className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
              >
                {t(locale, 'plain.nav.about')}
              </a>
            </li>
            <li>
              <a
                href={routePath('projects', locale)}
                className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
              >
                {t(locale, 'plain.nav.projects')}
              </a>
            </li>
            <li>
              <a
                href={routePath('contact', locale)}
                className="underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-focus)]"
              >
                {t(locale, 'plain.nav.contact')}
              </a>
            </li>
          </ul>
        </details>
      </section>
    </PlainLayout>
  );
}