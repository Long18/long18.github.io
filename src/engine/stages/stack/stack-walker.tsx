import type { CSSProperties } from 'react';

import type { StackCoinSkill } from './stack-data';
import { StackCoinFace } from './stack-coin-face';
import { coinSlot } from './stack-slot';

const CREW = ['new_yellow', 'new_blue', 'new_red'] as const;
const art = (name: string) => `${import.meta.env.BASE_URL}art/dontlookup/${name}.png`;

/** One character per coin: walks in holding it overhead, hands it to the pool, then fades out. */
export function StackWalker({ index, skill }: { index: number; skill: StackCoinSkill }) {
  const { side, lane } = coinSlot(index);
  return (
    <div
      className="stack__walker"
      style={{ '--side0': side, '--lane': lane, '--w': `var(--carry-${index}, 1)`, '--gave': `var(--gave-${index}, 1)` } as CSSProperties}
    >
      <div className="stack__body">
        <img src={art(CREW[index % CREW.length]!)} alt="" draggable={false} />
      </div>
      <span className="stack__held">
        <StackCoinFace skill={skill} />
      </span>
    </div>
  );
}
