import { useCallback, useEffect, useState } from 'react';
import { X } from 'runeicons-react/icons/X';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import { routePath } from '../../plain/routes';
import { plainOfferKeyDismiss } from './plain-offer-key-dismiss';
import {
  readPlainOfferDismissed,
  writePlainOfferDismissed,
} from './plain-offer-storage';

export type HudPlainOfferProps = {
  locale: Locale;
};

export function HudPlainOffer({ locale }: HudPlainOfferProps) {
  const [visible, setVisible] = useState(() => !readPlainOfferDismissed());

  const dismiss = useCallback(() => {
    writePlainOfferDismissed();
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      plainOfferKeyDismiss(event, dismiss);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [dismiss, visible]);

  if (!visible) {
    return null;
  }

  const plainHref = `${routePath('home', locale)}?plain`;

  return (
    <aside
      className="pointer-events-auto absolute inset-x-4 top-[4.75rem] z-10 flex justify-center md:inset-x-auto md:left-1/2 md:-translate-x-1/2"
      aria-label={t(locale, 'hud.plainOffer.aria')}
    >
      <div className="flex max-w-sm items-center gap-2 rounded-2xl border border-[var(--hud-border)] bg-[var(--hud-surface)] px-3 py-2 text-sm text-[var(--hud-fg)] shadow-[var(--hud-shadow)]">
        <p className="m-0">
          {t(locale, 'hud.plainOffer.prompt')}{' '}
          <a
          href={plainHref}
          className="underline underline-offset-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--hud-fg)]"
        >
          {t(locale, 'hud.plainOffer.link')}
          </a>
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center rounded-lg px-2 outline-offset-2 focus-visible:outline-2 focus-visible:outline-[var(--hud-fg)]"
          aria-label={t(locale, 'hud.plainOffer.close')}
        >
          <X aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}