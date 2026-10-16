import type { CSSProperties } from 'react';

import type { ResolvedProject } from '../../../content/snapshot/build-snapshot';
import { projectCoverSrc } from '../project-cover-src';
import { emitExploreOpen } from './explore-map-events';

type Props = { project: ResolvedProject; label: string; spot: { x: number; y: number }; low: boolean };

/**
 * The yellow tip above or below an open marker, in frame space so it follows the pan without scaling and
 * CSS clamps it inside the frame. A tap opens the project (the panel listens for the event).
 */
export function ExploreMarkerCard({ project, label, spot, low }: Props) {
  const src = projectCoverSrc(project);
  const style = { '--sx': spot.x, '--sy': spot.y } as CSSProperties;
  return (
    <button
      type="button"
      tabIndex={-1}
      className="explore-map__card ink-card"
      data-actor-anchor="card"
      data-low={low || undefined}
      style={style}
      onClick={() => emitExploreOpen({ id: project.id })}
    >
      {src && <img className="ink-photo explore-map__thumb" src={src} alt="" draggable={false} />}
      <span className="ink-label">{label}</span>
      <strong>{project.title}</strong>
      <span>{project.headline}</span>
    </button>
  );
}
