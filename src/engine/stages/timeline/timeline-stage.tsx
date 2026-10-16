import type { CSSProperties } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import type { StageView } from '../stage-view';
import { timelineData } from './timeline-snapshot-data';
import { createTimelineCast } from './timeline-cast';
import { ROAD_PATH, roadY } from './timeline-road';
import { signMark, timelineVars } from './timeline-vars';

const at = (i: number): CSSProperties => ({ '--i': i } as CSSProperties);

/** An ink road draws left to right; each year gets a signpost and the active one fills the yellow tip. */
export const timelineStage = (snapshot: ContentSnapshot): StageView => {
  const { years } = timelineData(snapshot);
  return {
    id: 'timeline',
    vars: (t) => timelineVars(t, years),
    cast: createTimelineCast(years.length),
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
          <div className="timeline__track" data-actor-anchor="track">
            <svg className="timeline__road" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
              <path d={ROAD_PATH} pathLength="1" />
            </svg>
            {data.years.map((y, i) => {
              const mark = signMark(i, data.years.length);
              const left = `${mark * 100}%`;
              return (
                <span key={y} className="timeline__sign ink-label" style={{ ...at(i), left, '--ground': roadY(mark), '--on': `var(--spawn-${i}, 0)` } as CSSProperties}>
                  {y}
                </span>
              );
            })}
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
