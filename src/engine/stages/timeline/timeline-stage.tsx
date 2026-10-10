import type { CSSProperties } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import type { StageView } from '../stage-view';
import { timelineData } from './timeline-snapshot-data';
import { ROAD_PATH } from './timeline-road';
import { signMark, timelineVars } from './timeline-vars';

const CREW = ['new_yellow', 'new_blue', 'new_red'] as const;
const art = (i: number) => `${import.meta.env.BASE_URL}art/dontlookup/${CREW[i % CREW.length]}.png`;
const at = (i: number): CSSProperties => ({ '--i': i } as CSSProperties);

/** An ink road draws left to right; each year gets a signpost and the active one fills the yellow tip. */
export const timelineStage = (snapshot: ContentSnapshot): StageView => {
  const { years } = timelineData(snapshot);
  return {
    id: 'timeline',
    vars: (t) => timelineVars(t, years),
    Component: ({ ctx }) => {
      const data = timelineData(ctx.snapshot);
      const copy = stageCopy(ctx.snapshot, ctx.locale, 'timeline');
      return (
        <div className="timeline" data-tier={ctx.tier}>
          {data.years.length > 0 && (
            <span className="timeline__meter ink-pill">
              <span className="ink-label">{copy['game-label']}</span>
              <span className="timeline__year" />
            </span>
          )}
          <div className="timeline__track">
            <svg className="timeline__road" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
              <path d={ROAD_PATH} pathLength="1" />
            </svg>
            {data.years.map((y, i) => {
              const mark = signMark(i, data.years.length);
              const left = `${mark * 100}%`;
              return (
                <span key={y}>
                  <span className="timeline__sign ink-label" style={{ ...at(i), left, '--x': mark, '--on': `var(--spawn-${i}, 0)` } as CSSProperties}>
                    {y}
                  </span>
                  <span className="timeline__spawn" style={{ left, '--x': mark, '--s': `var(--spawn-${i}, 0)` } as CSSProperties}>
                    <img src={art(i + 1)} alt="" draggable={false} />
                  </span>
                </span>
              );
            })}
            {data.years.length > 0 && (
              <span className="timeline__runner" style={{ '--x': 'var(--road, 0)' } as CSSProperties}>
                <img src={art(0)} alt="" draggable={false} />
              </span>
            )}
          </div>
          <div className="timeline__tips">
            {data.tips.map((lines, i) => (
              <p key={data.years[i]} className="timeline__tip ink-card" style={at(i)}>
                {lines.map((l) => <span key={l}>{l}</span>)}
              </p>
            ))}
          </div>
        </div>
      );
    },
  };
};
