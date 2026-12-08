import { fill, translate, type Locale } from '../i18n/messages';
import { useXpStore } from '../store/xp-store';
import { XpToast } from './xp-toast';

/** The visitor's XP, top right, with the award toast under it; the experience HUD and `PlainHud` both draw it. */
export function XpPill({ locale }: { locale: Locale }) {
  const total = useXpStore((state) => state.total);
  return (
    <div className="hud-xp-anchor">
      <div className="hud-xp" role="img" aria-label={fill(translate(locale, 'hud.xp.aria'), { xp: String(total) })}>
        <img className="hud-xp__star" src={`${import.meta.env.BASE_URL}assets/zero/ui/xp.webp`} width={16} height={16} alt="" />
        <span className="hud-xp__value">{total}</span>
        <span className="hud-xp__unit">{translate(locale, 'hud.xp.unit')}</span>
      </div>
      <XpToast locale={locale} />
    </div>
  );
}
