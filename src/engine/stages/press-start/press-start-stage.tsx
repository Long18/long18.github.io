import { stageCopy } from '../../../content/stage-copy';
import type { StageView } from '../stage-view';
import { pressStartVars } from './press-start-vars';

const CREW = ['new_yellow', 'new_blue', 'new_red'] as const;
const art = (name: string) => `${import.meta.env.BASE_URL}art/dontlookup/${name}.png`;

/** Owner's name in display type with the three characters on a baseline. */
export const pressStartStage: StageView = {
  id: 'press-start',
  vars: pressStartVars,
  Component: ({ ctx }) => {
    const copy = stageCopy(ctx.snapshot, ctx.locale, 'press-start');
    return (
      <div className="press-start">
        <h1 className="press-start__name">{copy.headline}</h1>
        <p className="press-start__role ink-label">{copy.subtitle}</p>
        <div className="press-start__crew">
          {CREW.map((name) => (
            <img key={name} src={art(name)} alt="" draggable={false} />
          ))}
        </div>
      </div>
    );
  },
};
