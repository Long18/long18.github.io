import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';

type HudHintProps = { locale: Locale };

export function HudHint({ locale }: HudHintProps) {
  return (
    <div className="hint" aria-live="polite">
      <span className="hint__line" aria-hidden="true" />
      <span>{translate(locale, 'hud.hint.scroll')}</span>
    </div>
  );
}
