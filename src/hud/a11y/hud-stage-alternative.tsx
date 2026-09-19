import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import {
  activeStagePlainHref,
  activeStageTitle,
} from './stage-plain-route';

export type HudStageAlternativeProps = {
  store: EngineStore;
  locale: Locale;
};

export function HudStageAlternative({ store, locale }: HudStageAlternativeProps) {
  const stageIndex = useSnapshot(store, (s) => s.stageIndex);
  const title = activeStageTitle(stageIndex, locale);
  const href = activeStagePlainHref(stageIndex, locale);
  const lead = t(locale, 'hud.stage.canvasAlt').replace('{title}', title);

  return (
    <div className="sr-only">
      <p>
        {lead}{' '}
        <a href={href}>{t(locale, 'hud.stage.plainLink')}</a>
      </p>
    </div>
  );
}