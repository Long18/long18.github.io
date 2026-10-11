import { stageCopy } from '../../../content/stage-copy';
import type { StageView } from '../stage-view';
import { createPressStartCast } from './press-start-cast';
import { TICKER_COINS } from './press-start-crowd';
import { pressStartVars } from './press-start-vars';

const art = (name: string) => `${import.meta.env.BASE_URL}art/dontlookup/${name}.png`;
const COPIES = [0, 1] as const;

/** Owner's name in display type with a baseline for the jelly trio and crowd (drawn by the actors layer) and a coin ticker below. */
export const pressStartStage: StageView = {
  id: 'press-start',
  vars: pressStartVars,
  cast: createPressStartCast(),
  Component: ({ ctx }) => {
    const copy = stageCopy(ctx.snapshot, ctx.locale, 'press-start');
    return (
      <div className="press-start">
        <h1 className="press-start__name">{copy.headline}</h1>
        <p className="press-start__role ink-label">{copy.subtitle}</p>
        <div className="press-start__row" data-actor-anchor="baseline" />
        <span className="press-start__pill-anchor" data-actor-anchor="pill" />
        <div className="press-start__ticker" aria-hidden="true">
          {COPIES.map((c) => (
            <div key={c} className="press-start__strip">
              {Array.from({ length: TICKER_COINS }, (_, i) => (
                <img key={i} src={art('coin')} alt="" draggable={false} />
              ))}
            </div>
          ))}
        </div>
      </div>
    );
  },
};
