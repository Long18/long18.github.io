import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { formatLoadCount } from './hud-view';

type HudLoaderProps = { locale: Locale };

export function HudLoader({ locale }: HudLoaderProps) {
  const loadProgress = useExperienceStore((state) => state.snapshot.loadProgress);
  const value = Math.round(loadProgress * 100);

  return (
    <div
      className="loader"
      role="progressbar"
      aria-label={translate(locale, 'hud.loader.aria')}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
    >
      <span className="loader__count">{formatLoadCount(loadProgress)}</span>
      <span className="loader__unit">{translate(locale, 'hud.loader.unit')}</span>
    </div>
  );
}
