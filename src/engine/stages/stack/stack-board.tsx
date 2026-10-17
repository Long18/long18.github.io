import { stageCopy } from '../../../content/stage-copy';
import { stageDataStack } from '../stage-data';
import type { StageContext } from '../stage-view';

/** Skills counter only; basin and coins are in the world set (no tap-to-flip — canvas is pointer-events none). */
export function StackBoard({ ctx }: { ctx: StageContext }) {
  const copy = stageCopy(ctx.snapshot, ctx.locale, 'stack');
  const coins = stageDataStack(ctx.snapshot).coins;
  return (
    <div className="stack">
      <span className="stack__counter ink-pill">
        <span className="ink-label">{copy['game-label']}</span>
        <span className="stack__count">/ {coins.length}</span>
      </span>
    </div>
  );
}