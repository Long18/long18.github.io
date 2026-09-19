import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { AboutEducationSection } from './about-education';
import { AboutExperienceSection } from './about-experience';
import {
  aboutLinkClass,
  aboutMutedClass,
  plainTextOrComingSoon,
  resumeHref,
} from './about-plain-helpers';
import { AboutSkillsSection } from './about-skills';
import { PlainLayout } from './plain-layout';

export type AboutPageProps = {
  locale: Locale;
  snapshot: ContentSnapshot;
};

export function AboutPage({ locale, snapshot }: AboutPageProps) {
  const { profile, experience, education, skills } = snapshot;
  const resume = resumeHref(snapshot);
  const resumeLabel = t(locale, 'plain.about.resume');

  return (
    <PlainLayout locale={locale} pageId="about" snapshot={snapshot}>
      <h1 className="font-[family-name:var(--font-display)] text-3xl text-[var(--color-accent)]">
        {t(locale, 'plain.about.h1')}
      </h1>

      <p className="mt-6 text-xl font-semibold">{profile.full_name}</p>
      <p className="mt-2 text-lg text-[var(--hud-fg-muted)]">{profile.role}</p>
      <p
        className={`mt-2 ${profile.location.trim() ? '' : aboutMutedClass}`}
      >
        {plainTextOrComingSoon(locale, profile.location)}
      </p>
      <p
        className={`mt-4 max-w-prose leading-relaxed ${
          profile.statement.trim() ? '' : aboutMutedClass
        }`}
      >
        {plainTextOrComingSoon(locale, profile.statement)}
      </p>

      <p className="mt-4">
        {resume ? (
          <a href={resume} className={aboutLinkClass}>
            {resumeLabel}
          </a>
        ) : (
          <button
            type="button"
            disabled
            aria-disabled="true"
            className={`${aboutMutedClass} cursor-not-allowed`}
          >
            {resumeLabel} — {t(locale, 'plain.comingSoon')}
          </button>
        )}
      </p>

      <AboutExperienceSection locale={locale} experience={experience} />
      <AboutEducationSection locale={locale} education={education} />
      <AboutSkillsSection locale={locale} skills={skills} />
    </PlainLayout>
  );
}