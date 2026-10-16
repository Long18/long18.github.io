import type { StageVars, StageView } from '../stage-view';
import { createExploreCast } from './explore-cast';
import { ExploreMap } from './explore-map';
import { clampPan, panStep, type Pan } from './explore-pan';

/**
 * A pannable, zoomable ink map (D27 controls). Pan state lives in this view instance, shared by
 * the component's input handlers and `update`, which steps the fling and writes it every frame.
 */
export const exploreStage = (): StageView => {
  const pan: Pan = { x: 0, y: 0, zoom: 1, vx: 0, vy: 0 };
  const bounds = { w: 0, h: 0 };
  const out: StageVars = { '--x': 0, '--y': 0, '--zoom': 1 };
  return {
    id: 'explore',
    cast: createExploreCast(),
    // Markers pop in with t; the pan keys are the rest state that `update` overwrites every frame.
    vars: (t) => ({ '--t': t, '--x': 0, '--y': 0, '--zoom': 1 }),
    update: (dt) => {
      if (pan.vx !== 0 || pan.vy !== 0) clampPan(panStep(pan, dt, pan), bounds, pan);
      out['--x'] = pan.x;
      out['--y'] = pan.y;
      out['--zoom'] = pan.zoom;
      return out;
    },
    Component: ({ ctx }) => <ExploreMap ctx={ctx} pan={pan} bounds={bounds} />,
  };
};
