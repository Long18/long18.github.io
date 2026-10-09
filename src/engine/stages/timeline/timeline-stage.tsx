import type { CSSProperties } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import type { StageView } from '../stage-view';
import { timelineData } from './timeline-snapshot-data';
import { timelineVars } from './timeline-vars';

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
              <path d="M0 70 C 150 20, 300 110, 500 65 S 850 20, 1000 60" pathLength="1" />
            </svg>
            {data.years.map((y, i) => (
              <span key={y} className="timeline__sign ink-label" style={{ ...at(i), left: `${((i + 0.5) / data.years.length) * 100}%` }}>
                {y}
              </span>
            ))}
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
