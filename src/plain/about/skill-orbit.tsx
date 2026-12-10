import type { CSSProperties } from 'react';

import { MediaLoadReveal } from '../../components/media-load-reveal/media-load-reveal';
import type { SkillRow } from '../../content/schema';
import { resolveSkillCoinFace } from '@long18/stages/stack/skill-icons';
import '../../styles/skill-orbit.css';

const INNER_MAX = 6;
const OUTER_MAX = 12;

/** Featured skills with a brand mark circle close; the rest ride the outer ring. */
function rings(skills: SkillRow[]): SkillRow[][] {
  const sorted = skills.slice().sort((a, b) => Number(b.featured) - Number(a.featured) || a.sort - b.sort);
  const hasIcon = (skill: SkillRow) => resolveSkillCoinFace(skill).kind === 'icon';
  const inner = sorted.filter(hasIcon).slice(0, INNER_MAX);
  const outer = sorted.filter((skill) => !inner.includes(skill)).slice(0, OUTER_MAX);
  return [inner, outer].filter((ring) => ring.length > 0);
}

function Coin({ skill }: { skill: SkillRow }) {
  const face = resolveSkillCoinFace(skill);
  return (
    <span className="orbit__coin">
      {face.kind === 'icon' ? (
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d={face.path} fill="currentColor" />
        </svg>
      ) : (
        <span className="orbit__letters" aria-hidden="true">{face.text}</span>
      )}
      <span className="orbit__name">{skill.name}</span>
    </span>
  );
}

/**
 * The owner's portrait in the hold gate's glowing disc, with the skill coins circling it as they circle the hand on
 * stage 1. CSS turns the rings and keeps every coin upright; reduced motion holds them still.
 */
export function SkillOrbit({ skills, avatar, label }: { skills: SkillRow[]; avatar: string; label: string }) {
  return (
    <figure className="orbit" aria-label={label}>
      <span className="orbit__glow" aria-hidden="true" />
      <span className="orbit__pulse" aria-hidden="true" />
      <MediaLoadReveal seed={avatar} className="orbit__avatar-wrap">
        <img className="orbit__avatar" src={avatar} alt="" width={240} height={240} loading="eager" />
      </MediaLoadReveal>
      {rings(skills).map((ring, r) => (
        <ul key={r} className={`orbit__ring orbit__ring--${r}`} style={{ '--count': ring.length } as CSSProperties}>
          {ring.map((skill, i) => (
            <li key={skill.id} className="orbit__slot" style={{ '--i': i } as CSSProperties}>
              <Coin skill={skill} />
            </li>
          ))}
        </ul>
      ))}
    </figure>
  );
}
