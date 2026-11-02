import type { CSSProperties } from 'react';

import type { ResolvedProject } from '../../../content/snapshot/build-snapshot';
import { projectCoverSrc } from '../project-cover-src';
import { emitExploreOpen } from './explore-map-events';

type Props = {
  project: ResolvedProject;
  categoryLabel: string;
  screen: { x: number; y: number };
  bounds: { w: number; h: number };
  openLabel: string;
  low: boolean;
};

function projectYear(project: ResolvedProject): string {
  return (project.ended_on ?? project.started_on).slice(0, 4);
}

/** Yellow tip beside the projected pin: title, stack, role, and open link. */
export function ExploreMarkerCard({ project, categoryLabel, screen, bounds, openLabel, low }: Props) {
  const src = projectCoverSrc(project);
  const style = {
    '--px': screen.x / bounds.w,
    '--py': screen.y / bounds.h,
  } as CSSProperties;
  return (
    <div
      className="explore-map__card ink-card"
      data-actor-anchor="card"
      data-low={low || undefined}
      data-side={screen.x > bounds.w * 0.55 ? 'left' : 'right'}
      style={style}
    >
      {src ? <img className="ink-photo explore-map__thumb" src={src} alt="" draggable={false} /> : null}
      <span className="ink-label">{categoryLabel}</span>
      <strong>{project.title}</strong>
      <span className="explore-map__meta">
        {projectYear(project)}
        {project.role ? ` · ${project.role}` : ''}
      </span>
      {project.tech.length ? (
        <ul className="explore-map__chips" aria-label={categoryLabel}>
          {project.tech.map((chip) => (
            <li key={chip} className="ink-pill ink-label">
              {chip}
            </li>
          ))}
        </ul>
      ) : null}
      {project.summary ? <p className="explore-map__summary">{project.summary}</p> : null}
      <button type="button" className="ink-pill explore-map__open" onClick={(event) =>
          emitExploreOpen({
            id: project.id,
            cover: event.currentTarget.closest('.explore-map__card')?.querySelector<HTMLElement>('.explore-map__thumb'),
          })
        }>
        {openLabel}
      </button>
    </div>
  );
}