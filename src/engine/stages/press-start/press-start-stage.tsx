import { stageCopy } from '../../../content/stage-copy';
import type { StageView } from '../stage-view';
import { pressStartCameraPath } from './press-start-camera';
import { createPressStartCast } from './press-start-cast';
import { pressStartVars } from './press-start-vars';

/** Gate screen: name and role in the DOM; the jelly trio and coin fountain live in the world set. */
export const pressStartStage: StageView = {
  id: 'press-start',
  vars: pressStartVars,
  cast: createPressStartCast(),
  cameraPath: pressStartCameraPath,
  Component: ({ ctx }) => {
    const copy = stageCopy(ctx.snapshot, ctx.locale, 'press-start');
    return (
      <div className="press-start">
        <h1 className="press-start__name">{copy.headline}</h1>
        <p className="press-start__role ink-label">{copy.subtitle}</p>
      </div>
    );
  },
};