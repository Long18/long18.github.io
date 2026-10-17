import { stageCopy } from '../../../content/stage-copy';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { projectCoverSrc } from '../project-cover-src';
import { shippedProjects } from './shipped-projects';
import type { StageView } from '../stage-view';
import { createShippedCast } from './shipped-cast';
import { createShippedCameraPath } from './shipped-camera';
import { shippedVars } from './shipped-vars';

/** Shipped counter in DOM; shelf and crew are drawn in the world set. */
export const shippedStage = (snapshot: ContentSnapshot): StageView => {
  const covers = shippedProjects(snapshot).map(projectCoverSrc);
  const count = covers.length;
  return {
    id: 'shipped',
    vars: (t) => shippedVars(t, count),
    hold: (p) => ({ '--hold': p }),
    cast: createShippedCast(covers),
    cameraPath: createShippedCameraPath(count),
    Component: ({ ctx }) => {
      const copy = stageCopy(ctx.snapshot, ctx.locale, 'shipped');
      return (
        <div className="shipped">
          <span className="shipped__counter ink-pill">
            <span className="ink-label">{copy['game-label']}</span>
            <span className="shipped__count" />
          </span>
        </div>
      );
    },
  };
};