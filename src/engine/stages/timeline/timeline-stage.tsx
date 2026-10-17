import type { CSSProperties } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import type { ContentSnapshot } from '../../../content/snapshot/build-snapshot';
import type { StageView } from '../stage-view';
import { timelineCameraPath } from './timeline-camera';
import { timelineData } from './timeline-snapshot-data';
import { createTimelineCast } from './timeline-cast';
import { timelineVars } from './timeline-vars';

const at = (i: number): CSSProperties => ({ '--i': i } as CSSProperties);

/** Year meter and milestone tips in DOM; the 3D set draws the road and signposts. */
export const timelineStage = (snapshot: ContentSnapshot): StageView => {
  const { years } = timelineData(snapshot);
  return {
    id: 'timeline',
    vars: (t) => timelineVars(t, years),
    cast: createTimelineCast(years.length),
    cameraPath: timelineCameraPath,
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