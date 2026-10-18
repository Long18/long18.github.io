import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import { projectCoverSrc } from '../project-cover-src';
import { shippedProjects } from './shipped-projects';
import type { StageView } from '../stage-view';
import { createShippedCast } from './shipped-cast';
import { createShippedCameraPath } from './shipped-camera';
import { shippedVars } from './shipped-vars';

/** Shelf and crew are drawn in the world set; the counter lives in the title corner. */
export const shippedStage = (snapshot: ContentSnapshot): StageView => {
  const covers = shippedProjects(snapshot).map(projectCoverSrc);
  const count = covers.length;
  return {
    id: 'shipped',
    vars: (t) => shippedVars(t, count),
    hold: (p) => ({ '--hold': p }),
    cast: createShippedCast(covers),
    cameraPath: createShippedCameraPath(count),
    Component: () => <div className="shipped" />,
  };
};