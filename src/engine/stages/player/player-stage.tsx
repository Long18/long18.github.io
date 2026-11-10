import type { StageView } from '../stage-view';
import { playerCameraPath } from './player-camera';
import { playerVars } from './player-vars';

/** Player stage: panels carry copy; Zero's hand, the profile board and the skill coins live in the world set (D41). */
export const playerStage: StageView = {
  id: 'player',
  vars: playerVars,
  cameraPath: playerCameraPath,
  Component: () => <div className="player" aria-hidden="true" />,
};