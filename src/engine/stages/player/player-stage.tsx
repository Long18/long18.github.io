import type { CSSProperties } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import type { StageView } from '../stage-view';
import { MATES, POP_COINS } from './player-group';
import { playerData } from './player-data';
import { playerVars } from './player-vars';

const art = (name: string) => `${import.meta.env.BASE_URL}art/dontlookup/${name}.png`;

/** The yellow character walks in; a stat card shows years in games with a bar. */
export const playerStage: StageView = {
  id: 'player',
  vars: playerVars,
  Component: ({ ctx }) => {
    const copy = stageCopy(ctx.snapshot, ctx.locale, 'player');
    const { years } = playerData(ctx.snapshot, new Date());
    return (
      <div className="player" style={{ '--years': years } as CSSProperties}>
        <div className="player__group">
          <img className="player__hero" src={art('new_yellow')} alt="" draggable={false} />
          {MATES.map((m) => (
            <img key={m.name} className="player__mate" style={{ '--lag': m.lag } as CSSProperties} src={art(m.name)} alt="" draggable={false} />
          ))}
        </div>
        <div className="player__stat">
          {POP_COINS.map((c, i) => (
            <span key={i} className="player__coin" style={{ '--dx': `${c.dx}rem`, '--p': `var(--pop${i}, 1)` } as CSSProperties}>
              <img src={art('coin')} alt="" draggable={false} />
            </span>
          ))}
          <div className="player__card ink-card">
            <span className="ink-label">{copy['game-label']}</span>
            <span className="player__years" />
            <span className="player__bar ink-meter"><span /></span>
          </div>
        </div>
      </div>
    );
  },
};
