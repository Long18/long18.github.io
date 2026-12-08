import { useState } from 'react';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { fill, translate, type Locale } from '../i18n/messages';
import { XpSheet } from '../panels/visitor/xp-sheet';
import { levelFor } from '../progression/level-for';
import { useVisitorStore } from '../store/visitor-store';
import { useXpStore } from '../store/xp-store';
import { XpToast } from './xp-toast';

/**
 * The visitor's XP, top right, with the award toast under it; it opens the XP sheet. A signed-in visitor sees their
 * account's total and level title, a guest the XP kept on this device. The experience HUD and `PlainHud` both draw it.
 */
export function XpPill({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const guestTotal = useXpStore((state) => state.total);
  const signedIn = useVisitorStore((state) => state.user !== null);
  const profileTotal = useVisitorStore((state) => state.profile?.xp_total ?? null);
  // Until the server has awarded anything, the account has no profile row and the device's count stands in.
  const total = signedIn && profileTotal !== null ? profileTotal : guestTotal;
  const title = signedIn ? levelFor(loadSnapshot(locale).progression?.levels ?? [], total).current?.title : undefined;
  return (
    <div className="hud-xp-anchor">
      <button
        type="button"
        className="hud-xp"
        aria-haspopup="dialog"
        aria-label={fill(translate(locale, 'hud.xp.aria'), { xp: String(total) })}
        data-track-id="hud-xp"
        onClick={() => setOpen(true)}
      >
        <img className="hud-xp__star" src={`${import.meta.env.BASE_URL}assets/zero/ui/xp.webp`} width={16} height={16} alt="" />
        {title ? <span className="hud-xp__title">{title}</span> : null}
        <span className="hud-xp__value">{total}</span>
        <span className="hud-xp__unit">{translate(locale, 'hud.xp.unit')}</span>
      </button>
      <XpToast locale={locale} />
      <XpSheet locale={locale} xp={total} open={open} onOpenChange={setOpen} />
    </div>
  );
}
