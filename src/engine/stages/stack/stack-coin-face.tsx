import type { StackCoinSkill } from './stack-data';
import { resolveSkillCoinFace } from './skill-icons';

/** The coin picture with the skill's ink mark; shared by the carried and the landed coin. */
export function StackCoinFace({ skill }: { skill: StackCoinSkill }) {
  const face = resolveSkillCoinFace({ ...skill, icon: skill.icon ?? null });
  return (
    <>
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
    </>
  );
}
