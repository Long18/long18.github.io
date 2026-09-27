import { useRef } from 'react';
import { ArrowLeft } from 'runeicons-react/icons/ArrowLeft';
import { ArrowRight } from 'runeicons-react/icons/ArrowRight';

import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { projectYears } from '../../plain/project-years';

import { wrapDeckIndex } from './explore-projects';

export type ExploreDeckProps = {
  locale: Locale;
  projects: ResolvedProject[];
  index: number;
  ariaLabel: string;
  onIndexChange: (index: number) => void;
  onOpenProject: (projectId: string, tileIndex: number) => void;
};

export function ExploreDeck({
  locale,
  projects,
  index,
  ariaLabel,
  onIndexChange,
  onOpenProject,
}: ExploreDeckProps) {
  const dragX = useRef(0);
  const project = projects[index];
  if (!project) {
    return null;
  }

  const step = (delta: -1 | 1) => {
    onIndexChange(wrapDeckIndex(index, delta, projects.length));
  };

  const onPointerDown = (event: React.PointerEvent) => {
    dragX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerUp = (event: React.PointerEvent) => {
    const deltaX = event.clientX - dragX.current;
    if (Math.abs(deltaX) > 48) {
      step(deltaX < 0 ? 1 : -1);
    }
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  return (
    <div className="explore-deck" aria-label={ariaLabel}>
      <div
        className="explore-deck__card"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        <button
          type="button"
          className="explore-deck__title"
          data-project-id={project.id}
          onClick={() => onOpenProject(project.id, index)}
        >
          {project.title}
        </button>
        <p className="explore-deck__meta">{projectYears(project)}</p>
      </div>
      <div className="explore-deck__controls">
        <button
          type="button"
          className="inline-flex items-center gap-2"
          onClick={() => step(-1)}
        >
          <ArrowLeft size={20} aria-hidden="true" />
          <span>{t(locale, 'panels.explore.deck.prev')}</span>
        </button>
        <span aria-live="polite" className="explore-deck__count">
          {index + 1} / {projects.length}
        </span>
        <button
          type="button"
          className="inline-flex items-center gap-2"
          onClick={() => step(1)}
        >
          <span>{t(locale, 'panels.explore.deck.next')}</span>
          <ArrowRight size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}