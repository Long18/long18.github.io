import type { StageView } from '../stage-view';
import { playerCameraPath } from './player-camera';
import { createPlayerCast } from './player-cast';
import { playerVars } from './player-vars';

/** Player stage: panels carry copy; the podium, YRS board and bar live in the world set. */
export const playerStage: StageView = {
  id: 'player',
  vars: playerVars,
  cast: createPlayerCast(),
  cameraPath: playerCameraPath,
  Component: () => <div className="player" aria-hidden="true" />,
};