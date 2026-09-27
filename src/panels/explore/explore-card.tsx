import { useEffect, useId, useRef, type KeyboardEvent } from 'react';
import { X } from 'runeicons-react/icons/X';

import type { ContentSnapshot, ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { ProjectLinks } from '../../plain/project-links';
import { projectYears } from '../../plain/project-years';
import { routePath } from '../../plain/routes';

import { dispatchPortfolioMuffle, dispatchPortfolioUiClick } from '../../engine/audio/attach-audio';

import {
  categoryLabelForProject,
  shouldCloseExploreCard,
} from './explore-projects';

export type ExploreCardProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
  project: ResolvedProject;
  onClose: (returnTileIndex: number) => void;
  returnTileIndex: number;
  embedded?: boolean;
};

export function ExploreCard({
  locale,
  snapshot,
  project,
  onClose,
  returnTileIndex,
  embedded = false,
}: ExploreCardProps) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  useEffect(() => {
    closeRef.current?.focus();
    dispatchPortfolioMuffle(true);
    return () => dispatchPortfolioMuffle(false);
  }, [project.id]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (shouldCloseExploreCard(event.key)) {
      event.preventDefault();
      dispatchPortfolioUiClick();
      onClose(returnTileIndex);
    }
  };

  const handleClose = () => {
    dispatchPortfolioUiClick();
    onClose(returnTileIndex);
  };

  const category = categoryLabelForProject(snapshot, project.category_id);
  const plainHref = routePath('project', locale, project.slug);
  const roleText = project.role.trim();

  const dialog = (
      <div
        role="dialog"
        aria-modal={embedded ? undefined : true}
        aria-labelledby={titleId}
        aria-label={t(locale, 'panels.explore.card.aria').replace(
          '{title}',
          project.title,
        )}
        className="explore-card"
      >
        <button
          ref={closeRef}
          type="button"
          className="explore-card__close"
          onClick={handleClose}
          aria-label={t(locale, 'panels.explore.card.close')}
        >
          <X size={20} aria-hidden="true" />
          <span>{t(locale, 'panels.explore.card.close')}</span>
        </button>
        <p className="explore-card__eyebrow">{category}</p>
        <h2 id={titleId} className="explore-card__title">
          {project.title}
        </h2>
        <p className="explore-card__years">{projectYears(project)}</p>
        {roleText ? (
          <p className="explore-card__role">
            {t(locale, 'plain.projects.role')}: {roleText}
          </p>
        ) : null}
        {project.summary.trim() ? (
          <p className="explore-card__summary">{project.summary}</p>
        ) : null}
        <ProjectLinks locale={locale} project={project} />
        <a className="explore-card__plain" href={plainHref}>
          {t(locale, 'panels.explore.card.openPlain')}
        </a>
      </div>
  );

  if (embedded) {
    return <div onKeyDown={handleKeyDown}>{dialog}</div>;
  }

  return (
    <div className="explore-card__backdrop" onKeyDown={handleKeyDown}>
      {dialog}
    </div>
  );
}