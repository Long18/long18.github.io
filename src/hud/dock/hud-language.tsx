import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { languageAriaKey, nextLocale } from './dock-helpers';

export type HudLanguageProps = {
  locale: Locale;
  onChange: (locale: Locale) => void;
};

export function HudLanguage({ locale, onChange }: HudLanguageProps) {
  const ariaKey = languageAriaKey(locale);

  return (
    <button
      type="button"
      className="inline-flex min-h-[var(--hud-control)] items-center gap-0.5 rounded-full border border-[var(--hud-border)] bg-[var(--hud-surface)] px-3 text-[var(--hud-fg)]"
      aria-label={t(locale, ariaKey)}
      onClick={() => onChange(nextLocale(locale))}
    >
      <span
        className={
          locale === 'en'
            ? 'text-[var(--hud-fg)]'
            : 'text-[var(--hud-fg-muted)]'
        }
      >
        {t(locale, 'hud.language.pill.en')}
      </span>
      <span className="text-[var(--hud-fg-muted)]">
        {t(locale, 'hud.language.separator')}
      </span>
      <span
        className={
          locale === 'vi'
            ? 'text-[var(--hud-fg)]'
            : 'text-[var(--hud-fg-muted)]'
        }
      >
        {t(locale, 'hud.language.pill.vi')}
      </span>
    </button>
  );
}