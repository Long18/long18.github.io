import type { CSSProperties } from 'react';

import type { StackCoinSkill } from './stack-data';
import { StackCoinFace } from './stack-coin-face';
import { coinSlot } from './stack-slot';

type Props = { skill: StackCoinSkill; index: number; flipped: boolean; onFlip: () => void };

/** One skill coin; pointer-only (the host is aria-hidden, the plain page lists the same skills). */
export function StackCoin({ skill, index, flipped, onFlip }: Props) {
  const { col, row, side, lane } = coinSlot(index);
  return (
    <button
      type="button"
      tabIndex={-1}
      className="stack__coin"
      data-flipped={flipped || undefined}
      aria-label={skill.name}
      aria-pressed={flipped}
      onClick={onFlip}
      style={{ '--col': col, '--row': row, '--side0': side, '--lane': lane, '--d': `var(--drop-${index}, 1)` } as CSSProperties}
    >
      <StackCoinFace skill={skill} />
      {flipped ? <span className="stack__name ink-pill">{skill.name}</span> : null}
    </button>
  );
}
