import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { zeroUrl } from '../engine/world/zero/zero-assets';
import { fastVisit, useExperienceStore } from '../store/experience-store';

type HudLoaderProps = { locale: Locale };

/**
 * Zero's loading screen: a deep green field and a white counter in the lower left that runs from 99 down in steps of three
 * (`99 - floor(progress * 33) * 3`, as Zero's does). When loading ends the field fades, the number slides up into Zero's logo
 * and, 2.2 s later, both slide off to the left (`loader.css`), under the gate's frost.
 */
export function HudLoader({ locale }: HudLoaderProps) {
  const loadProgress = useExperienceStore((state) => state.snapshot.loadProgress);
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const value = Math.round(loadProgress * 100);
  // Coming back to the experience (back button, repeat visit): no loading screen to flash for a few frames.
  if (fastVisit) return null;

  return (
    <div className="loader" data-open={phase !== 'loading' ? '' : undefined}>
      <div
        className="loader__body"
        role="progressbar"
        aria-label={translate(locale, 'hud.loader.aria')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <span className="loader__count">{99 - Math.floor(loadProgress * 33) * 3}</span>
        <img className="loader__logo" src={zeroUrl('brand/nav_logo_white.svg')} alt="" />
      </div>
    </div>
  );
}
