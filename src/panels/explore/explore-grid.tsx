import type { KeyboardEvent } from 'react';

import type { ResolvedProject } from '../../content/snapshot/build-snapshot';
import { projectYears } from '../../plain/project-years';

import {
  EXPLORE_GRID_COLUMNS,
  moveGridFocusIndex,
  type GridArrow,
} from './explore-projects';

export type ExploreGridProps = {
  projects: ResolvedProject[];
  ariaLabel: string;
  focusedIndex: number;
  onFocusIndexChange: (index: number) => void;
  onOpenProject: (projectId: string, tileIndex: number) => void;
};

export function ExploreGrid({
  projects,
  ariaLabel,
  focusedIndex,
  onFocusIndexChange,
  onOpenProject,
}: ExploreGridProps) {
  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const key = event.key;
    if (key === 'Enter') {
      const project = projects[focusedIndex];
      if (project) {
        event.preventDefault();
        onOpenProject(project.id, focusedIndex);
      }
      return;
    }
    if (
      key !== 'ArrowLeft' &&
      key !== 'ArrowRight' &&
      key !== 'ArrowUp' &&
      key !== 'ArrowDown'
    ) {
      return;
    }
    event.preventDefault();
    onFocusIndexChange(
      moveGridFocusIndex(
        focusedIndex,
        projects.length,
        EXPLORE_GRID_COLUMNS,
        key as GridArrow,
      ),
    );
  };

  return (
    <div
      className="explore-grid"
      role="grid"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
    >
      {projects.map((project, index) => (
        <button
          key={project.id}
          type="button"
          role="gridcell"
          className="explore-grid__tile"
          data-project-id={project.id}
          data-focused={index === focusedIndex ? 'true' : 'false'}
          tabIndex={index === focusedIndex ? 0 : -1}
          onFocus={() => onFocusIndexChange(index)}
          onClick={() => onOpenProject(project.id, index)}
        >
          <span className="explore-grid__title">{project.title}</span>
          <span className="explore-grid__meta">{projectYears(project)}</span>
        </button>
      ))}
    </div>
  );
}