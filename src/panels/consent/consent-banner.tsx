import type { RefObject } from 'react';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { SceneTone } from '../../engine/core/engine/snapshot';

const actionClass =
  'inline-flex min-h-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)] px-4 font-[family-name:var(--font-ui)] text-[length:var(--text-label)]';
const primaryClass = `${actionClass} border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-on-accent)]`;

export type ConsentBannerProps = {
  locale: Locale;
  tone: SceneTone;
  hostRef: RefObject<HTMLElement | null>;
  onAcceptAll: () => void;
  onDecline: () => void;
  onCustomize: () => void;
};

export function ConsentBanner({
  locale,
  tone,
  hostRef,
  onAcceptAll,
  onDecline,
  onCustomize,
}: ConsentBannerProps) {
  return (
    <section
      ref={hostRef}
      className="consent-banner pointer-events-auto"
      data-tone={tone}
      aria-label={t(locale, 'consent.banner.aria')}
    >
      <p className="consent-banner__text">{t(locale, 'consent.banner.summary')}</p>
      <span
        className="consent-banner__privacy"
        aria-disabled="true"
        title={t(locale, 'consent.banner.privacyTitle')}
      >
        {t(locale, 'consent.banner.privacy')}
      </span>
      <div className="consent-banner__actions">
        <button type="button" className={primaryClass} onClick={onAcceptAll}>
          {t(locale, 'consent.banner.acceptAll')}
        </button>
        <button type="button" className={actionClass} onClick={onDecline}>
          {t(locale, 'consent.banner.decline')}
        </button>
        <button type="button" className={actionClass} onClick={onCustomize}>
          {t(locale, 'consent.banner.customize')}
        </button>
      </div>
    </section>
  );
}