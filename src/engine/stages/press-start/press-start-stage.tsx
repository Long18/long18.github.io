import type { CSSProperties } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import type { StageView } from '../stage-view';
import { CROWD, TICKER_COINS, type CrowdMember } from './press-start-crowd';
import { pressStartVars } from './press-start-vars';

const CREW = ['new_yellow', 'new_blue', 'new_red'] as const;
const art = (name: string) => `${import.meta.env.BASE_URL}art/dontlookup/${name}.png`;
const COPIES = [0, 1] as const;

const crowdOf = (side: CrowdMember['side']) => (
  <div className={`press-start__crowd press-start__crowd--${side}`}>
    {CROWD.filter((m) => m.side === side).map((m, i) => (
      <img key={i} className={`press-start__mate press-start__mate--${m.size}`} style={{ '--i': i } as CSSProperties} src={art(m.name)} alt="" draggable={false} />
    ))}
  </div>
);

/** Owner's name in display type with the three characters on a baseline, a crowd around them and a coin ticker below. */
export const pressStartStage: StageView = {
  id: 'press-start',
  vars: pressStartVars,
  Component: ({ ctx }) => {
    const copy = stageCopy(ctx.snapshot, ctx.locale, 'press-start');
    return (
      <div className="press-start">
        <h1 className="press-start__name">{copy.headline}</h1>
        <p className="press-start__role ink-label">{copy.subtitle}</p>
        <div className="press-start__row">
          {crowdOf('left')}
          <div className="press-start__crew">
            {CREW.map((name) => (
              <img key={name} src={art(name)} alt="" draggable={false} />
            ))}
          </div>
          {crowdOf('right')}
        </div>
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
