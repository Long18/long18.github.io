import { useEffect, useState } from 'react';

import { skillForChipLabel } from './stack-chip-catalog';
import { StackChipIcon } from './stack-chip-icon';
import { emitStackHover, onStackHover } from './stack-hover-events';
import { resolveSkillCoinFace } from './skill-icons';

export function StackCardChips({
  title,
  chips,
  activeChipCount,
}: {
  title: string;
  chips: string[];
  activeChipCount: number;
}) {
  const [hotSkillId, setHotSkillId] = useState<string | null>(null);

  useEffect(() => onStackHover((skillId) => setHotSkillId(skillId)), []);

  return (
    <ul className="stage-card__chips" aria-label={title}>
      {chips.map((label, i) => {
        const skill = skillForChipLabel(label);
        const face =
          skill &&
          resolveSkillCoinFace({
            name: skill.name,
            icon: skill.icon ?? null,
            mark: skill.mark,
          });
        const hot = skill ? hotSkillId === skill.id : false;
        return (
          <li
            key={label}
            className="stage-card__chip"
            data-active={i < activeChipCount ? 'true' : 'false'}
            data-hot={hot ? 'true' : 'false'}
            data-skill={skill?.id}
            onPointerEnter={skill ? () => emitStackHover(skill.id) : undefined}
            onPointerLeave={skill ? () => emitStackHover(null) : undefined}
          >
            {face ? <StackChipIcon face={face} /> : null}
            {label}
          </li>
        );
      })}
    </ul>
  );
}