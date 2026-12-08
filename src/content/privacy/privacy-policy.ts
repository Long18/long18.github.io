import { PRIVACY_EN } from './privacy-en';
import { PRIVACY_VI } from './privacy-vi';

export type PrivacySection = { id: string; heading: string; paragraphs: string[]; items: string[] };

export type PrivacyPolicy = {
  title: string;
  description: string;
  updated: string;
  intro: string;
  sections: PrivacySection[];
  review: string;
};

/** Values the copy names: the owner's name and contact email (from the snapshot profile). */
export type PrivacyValues = { name: string; email: string };

const fill = (text: string, values: PrivacyValues) =>
  text.replace(/\{(name|email)\}/g, (_, key: keyof PrivacyValues) => values[key]);

/** The privacy policy (D70) in one language, with `{name}` and `{email}` filled in. */
export function privacyPolicy(locale: 'en' | 'vi', values: PrivacyValues): PrivacyPolicy {
  const policy = locale === 'vi' ? PRIVACY_VI : PRIVACY_EN;
  return {
    ...policy,
    intro: fill(policy.intro, values),
    sections: policy.sections.map((section) => ({
      ...section,
      paragraphs: section.paragraphs.map((text) => fill(text, values)),
      items: section.items.map((text) => fill(text, values)),
    })),
  };
}
