import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { routePath } from '../routes';

export type ProjectNextLinkProps = {
  locale: Locale;
  next: ResolvedProject;
};

export function ProjectNextLink({ locale, next }: ProjectNextLinkProps) {
  const href = routePath('project', locale, next.slug);
  const coverSrc = next.cover?.poster_path ?? next.cover?.asset_path;
  const width = next.cover?.width ?? 160;
  const height = next.cover?.height ?? 100;

  return (
    <a className="project-page__next" href={href}>
      <span className="project-page__next-copy">
        <span className="project-page__next-label">{t(locale, 'plain.project.next')}</span>
        <span className="project-page__next-name">{next.title}</span>
      </span>
      <span className="project-page__next-cover">
        {coverSrc ? (
          <img
            src={coverSrc}
            alt=""
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="project-page__next-cover-empty" aria-hidden="true" />
        )}
      </span>
    </a>
  );
}