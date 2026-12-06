import type { CameraShot } from '@long18/engine-world/camera-shot';
import { explorePanBridgeRef } from '@long18/engine-world/sets/explore/explore-pan-bridge';
import type { StageVars, StageView } from '../stage-view';
import { createExploreCast } from './explore-cast';
import { exploreCameraShot } from './explore-camera';
import { ExploreView } from './explore-view';
import { clampPan, panStep, type Pan } from './explore-pan';
import { START_ZOOM } from './explore-marker-spot';

const SHOT: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 35 };

/** Stage 5: the card floor, or the full-screen 3D explore map behind a toggle; the map's pan state drives the camera and its input layer. */
export const exploreStage = (): StageView => {
  const pan: Pan = { x: 0, y: 0, zoom: START_ZOOM, vx: 0, vy: 0 };
  const bounds = { w: 0, h: 0 };
  const shot = SHOT;
  const out: StageVars = { '--t': 1 };
  const bridge = { pan, bounds, shot };
  explorePanBridgeRef.current = bridge;
  return {
    id: 'explore',
    cast: createExploreCast(),
    vars: (t) => ({ '--t': t }),
    cameraPath: () => exploreCameraShot(pan, bounds, shot),
    update: (dt) => {
      if (pan.vx !== 0 || pan.vy !== 0) clampPan(panStep(pan, dt, pan), bounds, pan);
      exploreCameraShot(pan, bounds, shot);
      if (explorePanBridgeRef.current) explorePanBridgeRef.current.shot = shot;
      out['--t'] = 1;
      return out;
    },
    Component: ({ ctx }) => <ExploreView ctx={ctx} pan={pan} bounds={bounds} shot={shot} />,
  };
};