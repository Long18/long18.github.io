import type { SkillCoinFace } from './skill-icons';

export function StackChipIcon({ face }: { face: SkillCoinFace }) {
  if (face.kind === 'letters') {
    return <span className="stage-card__chip-mark">{face.text}</span>;
  }
  return (
    <svg className="stage-card__chip-icon" viewBox="0 0 24 24" width={14} height={14} aria-hidden>
      <path d={face.path} fill={`#${face.hex}`} />
    </svg>
  );
}