import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { formatPlainDateRange } from './about-format-dates';
import { aboutMutedClass, plainTextOrComingSoon } from './about-plain-helpers';

export type AboutEducationSectionProps = {
  locale: Locale;
  education: ContentSnapshot['education'];
};

export function AboutEducationSection({
  locale,
  education,
}: AboutEducationSectionProps) {
  return (
    <section className="mt-10" aria-labelledby="about-education">
      <h2 id="about-education" className="text-lg font-semibold">
        {t(locale, 'plain.about.education')}
      </h2>
      {education.map((row) => (
        <article
          key={row.id}
          className="mt-6 border-t border-[var(--hud-border)] pt-6 first:mt-0 first:border-0 first:pt-0"
        >
          <h3 className="text-base font-semibold">{row.school}</h3>
          <p className="mt-1">{row.degree}</p>
          <p className={`mt-1 text-sm ${aboutMutedClass}`}>
            {formatPlainDateRange(locale, row.started_on, row.ended_on)}
          </p>
          <p
            className={`mt-3 max-w-prose ${
              row.note.trim() ? '' : aboutMutedClass
            }`}
          >
            {plainTextOrComingSoon(locale, row.note)}
          </p>
        </article>
      ))}
    </section>
  );
}