import type { SkillGroup, SkillRow } from '../content/schema';
import type { Locale } from '../i18n';
import { t, type I18nKey } from '../i18n';

const skillGroupOrder: readonly SkillGroup[] = [
  'language',
  'engine',
  'tool',
  'principle',
  'soft',
];

const skillGroupKey: Record<SkillGroup, I18nKey> = {
  language: 'plain.about.skillGroup.language',
  engine: 'plain.about.skillGroup.engine',
  tool: 'plain.about.skillGroup.tool',
  principle: 'plain.about.skillGroup.principle',
  soft: 'plain.about.skillGroup.soft',
};

function skillsByGroup(skills: SkillRow[]): Map<SkillGroup, SkillRow[]> {
  const grouped = new Map<SkillGroup, SkillRow[]>();
  for (const skill of skills) {
    const list = grouped.get(skill.group) ?? [];
    list.push(skill);
    grouped.set(skill.group, list);
  }
  for (const [group, list] of grouped) {
    list.sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) || a.sort - b.sort,
    );
    grouped.set(group, list);
  }
  return grouped;
}

export type AboutSkillsSectionProps = {
  locale: Locale;
  skills: SkillRow[];
};

export function AboutSkillsSection({ locale, skills }: AboutSkillsSectionProps) {
  const groupedSkills = skillsByGroup(skills);

  return (
    <section className="mt-10" aria-labelledby="about-skills">
      <h2 id="about-skills" className="text-lg font-semibold">
        {t(locale, 'plain.about.skills')}
      </h2>
      {skillGroupOrder.map((group) => {
        const list = groupedSkills.get(group);
        if (!list?.length) {
          return null;
        }
        return (
          <div key={group} className="mt-6">
            <h3 className="text-sm font-medium text-[var(--hud-fg-muted)]">
              {t(locale, skillGroupKey[group])}
            </h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {list.map((skill) => (
                <li
                  key={skill.id}
                  className={
                    skill.featured
                      ? 'rounded-md border border-[var(--color-accent)] px-2 py-0.5 text-sm'
                      : 'rounded-md border border-[var(--hud-border)] px-2 py-0.5 text-sm'
                  }
                >
                  {skill.name}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}