import { useState } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import { stageDataStack } from '../stage-data';
import type { StageContext } from '../stage-view';
import { StackCoin } from './stack-coin';
import { flippedCount, toggleFlip } from './stack-flip';
import type { SkillGroup } from './stack-data';

const GROUPS: SkillGroup[] = ['engine', 'language', 'tool'];

export function StackBoard({ ctx }: { ctx: StageContext }) {
  const copy = stageCopy(ctx.snapshot, ctx.locale, 'stack');
  const coins = stageDataStack(ctx.snapshot).coins;
  const [flipped, setFlipped] = useState<ReadonlySet<string>>(new Set());
  const flip = (id: string) => setFlipped((s) => toggleFlip(s, id));
  return (
    <div className="stack">
      <span className="stack__counter ink-pill">
        <span className="ink-label">{copy['game-label']}</span>
        <span className="stack__count">
          {flippedCount(flipped, coins.map((c) => c.id))} / {coins.length}
        </span>
      </span>
      <div className="stack__columns">
        {GROUPS.map((g) => (
          <div key={g} className="stack__column">
            {coins.map((c, i) =>
              c.group === g ? (
                <StackCoin key={c.id} skill={c} index={i} flipped={flipped.has(c.id)} onFlip={() => flip(c.id)} />
              ) : null,
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
