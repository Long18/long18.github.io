import { Volume2 } from 'runeicons-react/icons/Volume2';
import { VolumeOff } from 'runeicons-react/icons/VolumeOff';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';

export type HudSoundProps = {
  store: EngineStore;
  locale: Locale;
};

export function HudSound({ store, locale }: HudSoundProps) {
  const soundOn = useSnapshot(store, (snapshot) => snapshot.soundOn);

  return (
    <button
      type="button"
      className="inline-flex min-h-[var(--hud-control)] min-w-[var(--hud-control)] items-center justify-center rounded-full border border-[var(--hud-border)] bg-[var(--hud-surface)] text-[var(--hud-fg)]"
      aria-label={t(locale, 'hud.sound.label')}
      aria-pressed={soundOn}
      onClick={() => store.dispatch({ type: 'setSound', on: !soundOn })}
    >
      <span aria-hidden="true">
        {soundOn ? <Volume2 size={22} /> : <VolumeOff size={22} />}
      </span>
    </button>
  );
}