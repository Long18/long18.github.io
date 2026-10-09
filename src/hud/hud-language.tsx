import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

type HudLanguageProps = { locale: Locale };

export function HudLanguage({ locale }: HudLanguageProps) {
  const setLocale = useExperienceStore((state) => state.setLocale);
  const next = locale === 'en' ? 'vi' : 'en';

  return (
    <button
      className="hud-pill ink-pill"
      type="button"
      aria-label={translate(locale, locale === 'en' ? 'hud.language.ariaEn' : 'hud.language.ariaVi')}
      onClick={() => setLocale(next)}
    >
      {translate(locale, locale === 'en' ? 'hud.language.current.en' : 'hud.language.current.vi')}{' '}
      <span className="hud-pill__muted">
        / {translate(locale, locale === 'en' ? 'hud.language.other.en' : 'hud.language.other.vi')}
      </span>
    </button>
  );
}
