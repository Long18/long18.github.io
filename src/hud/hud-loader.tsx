import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { formatLoadCount } from './hud-view';
import { LoaderCoins } from './loader-coins';
import { LoaderScribble } from './loader-scribble';

type HudLoaderProps = { locale: Locale };

/** Paper panel with coins and a counter; an ink scribble opens it once loading ends. */
export function HudLoader({ locale }: HudLoaderProps) {
  const loadProgress = useExperienceStore((state) => state.snapshot.loadProgress);
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const value = Math.round(loadProgress * 100);

  return (
    <div className="loader" data-open={phase === 'loading' ? undefined : ''}>
      <div
        className="loader__body"
        role="progressbar"
        aria-label={translate(locale, 'hud.loader.aria')}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
      >
        <LoaderCoins percent={value} />
        <span className="loader__count">{formatLoadCount(loadProgress)}</span>
        <span className="loader__unit">{translate(locale, 'hud.loader.unit')}</span>
      </div>
      <span className="loader__hint" aria-hidden="true">
        {translate(locale, 'hud.loader.hint')}
      </span>
      <LoaderScribble />
    </div>
  );
}
