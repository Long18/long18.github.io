import type { CSSProperties } from 'react';

import type { StackCoinSkill } from './stack-data';
import { resolveSkillCoinFace } from './skill-icons';

type Props = { skill: StackCoinSkill; index: number; flipped: boolean; onFlip: () => void };

/** One skill coin; pointer-only (the host is aria-hidden, the plain page lists the same skills). */
export function StackCoin({ skill, index, flipped, onFlip }: Props) {
  const face = resolveSkillCoinFace({ ...skill, icon: skill.icon ?? null });
  return (
    <button
      type="button"
      tabIndex={-1}
      className="stack__coin"
      data-flipped={flipped || undefined}
      aria-label={skill.name}
      aria-pressed={flipped}
      onClick={onFlip}
      style={{ '--c': `var(--coin-${index}, 1)` } as CSSProperties}
    >
      <img src={`${import.meta.env.BASE_URL}art/dontlookup/coin.png`} alt="" draggable={false} />
      <span className="stack__face">
        {face.kind === 'icon' ? (
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={face.path} fill="var(--color-ink)" />
          </svg>
        ) : (
          <span className="stack__letters">{face.text}</span>
        )}
      </span>
      {flipped ? <span className="stack__name ink-pill">{skill.name}</span> : null}
    </button>
  );
}
