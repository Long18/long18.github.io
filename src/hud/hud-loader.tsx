import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { fastVisit, useExperienceStore } from '../store/experience-store';
import { formatLoadCount } from './hud-view';
import { LoaderCoins } from './loader-coins';
import { LoaderWord } from './loader-word';

type HudLoaderProps = { locale: Locale };

/** Paper panel with a scrambling word, coins and a counter; once loading ends it lifts off like a curtain. */
export function HudLoader({ locale }: HudLoaderProps) {
  const loadProgress = useExperienceStore((state) => state.snapshot.loadProgress);
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const value = Math.round(loadProgress * 100);
  const open = phase !== 'loading';
  // Coming back to the experience (back button, repeat visit): no loading screen to flash for a few frames.
  if (fastVisit) return null;

  return (
    <div className="loader" data-open={open ? '' : undefined}>
      <div
        className="loader__body"
        role="progressbar"
        aria-label={translate(locale, 'hud.loader.aria')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <LoaderWord text={translate(locale, 'hud.loader.word')} unit={translate(locale, 'hud.loader.unit')} open={open} />
        <LoaderCoins percent={value} />
        <span className="loader__count">{formatLoadCount(loadProgress)}</span>
      </div>
      <span className="loader__hint" aria-hidden="true">
        {translate(locale, 'hud.loader.hint')}
      </span>
    </div>
  );
}
