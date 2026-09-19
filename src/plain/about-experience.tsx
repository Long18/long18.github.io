import type { ResolvedExperience } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { formatPlainDateRange } from './about-format-dates';
import { aboutMutedClass, plainTextOrComingSoon } from './about-plain-helpers';

export type AboutExperienceSectionProps = {
  locale: Locale;
  experience: ResolvedExperience[];
};

function ExperienceEntry({
  locale,
  row,
}: {
  locale: Locale;
  row: ResolvedExperience;
}) {
  return (
    <article className="mt-6 border-t border-[var(--hud-border)] pt-6 first:mt-0 first:border-0 first:pt-0">
      <h3 className="text-base font-semibold">{row.company}</h3>
      <p className="mt-1">{row.role}</p>
      <p className={`mt-1 text-sm ${aboutMutedClass}`}>
        {formatPlainDateRange(locale, row.started_on, row.ended_on)}
      </p>
      <p
        className={`mt-3 max-w-prose leading-relaxed ${
          row.summary.trim() ? '' : aboutMutedClass
        }`}
      >
        {plainTextOrComingSoon(locale, row.summary)}
      </p>
      {row.highlights.length > 0 ? (
        <ul className="mt-3 list-disc pl-5">
          {row.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
      {row.tech.length > 0 ? (
        <p className={`mt-3 text-sm ${aboutMutedClass}`}>{row.tech.join(', ')}</p>
      ) : null}
    </article>
  );
}

export function AboutExperienceSection({
  locale,
  experience,
}: AboutExperienceSectionProps) {
  return (
    <section className="mt-10" aria-labelledby="about-experience">
      <h2 id="about-experience" className="text-lg font-semibold">
        {t(locale, 'plain.about.experience')}
      </h2>
      {experience.map((row) => (
        <ExperienceEntry key={row.id} locale={locale} row={row} />
      ))}
    </section>
  );
}