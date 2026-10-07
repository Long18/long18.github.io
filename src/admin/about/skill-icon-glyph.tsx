import { useState } from 'react';

import { simpleIconsSvgUrl, skillMarkLetters } from './skill-icon-slug';

type SkillIconGlyphProps = {
  name: string;
  icon: string | null;
  mark: string | null;
};

export function SkillIconGlyph({ name, icon, mark }: SkillIconGlyphProps) {
  const slug = icon?.trim().toLowerCase();
  const [broken, setBroken] = useState(false);

  if (slug && !broken) {
    return (
      <img
        className="skill-glyph"
        src={simpleIconsSvgUrl(slug)}
        alt=""
        onError={() => setBroken(true)}
      />
    );
  }

  return (
    <span className="skill-glyph skill-glyph--mark" aria-hidden>
      {skillMarkLetters(name, mark)}
    </span>
  );
}