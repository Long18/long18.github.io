import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { worksIndexHref, type WorksIndexState } from '../works/works-query';

export type ProjectBackLinkProps = {
  locale: Locale;
  worksState: WorksIndexState;
  className?: string;
};

export function ProjectBackLink({
  locale,
  worksState,
  className = 'project-page__back',
}: ProjectBackLinkProps) {
  return (
    <p className={className}>
      <a href={worksIndexHref(locale, worksState)} className="project-page__text-link">
        {t(locale, 'plain.projects.back')}
      </a>
    </p>
  );
}