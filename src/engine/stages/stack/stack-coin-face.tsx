import { InkCoin } from '../../../components/ink/ink-coin';
import type { StackCoinSkill } from './stack-data';
import { resolveSkillCoinFace } from './skill-icons';

/** Skill mark stamped on our ink coin; shared by the carried and the landed coin. */
export function StackCoinFace({ skill }: { skill: StackCoinSkill }) {
  const face = resolveSkillCoinFace({ ...skill, icon: skill.icon ?? null });
  const mark =
    face.kind === 'icon' ? (
      <svg viewBox="0 0 24 24" aria-hidden="true" className="stack__mark-icon">
        <path d={face.path} fill="currentColor" />
      </svg>
    ) : (
      <span className="stack__letters">{face.text}</span>
    );
  return <InkCoin mark={mark} size="100%" />;
}