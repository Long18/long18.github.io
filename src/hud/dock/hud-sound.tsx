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
      <svg
        width="22"
        height="13"
        viewBox="0 0 20 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        aria-hidden="true"
      >
        <path d="M1.6 6 C3.6 1.5 5.6 1.5 7.6 6 S11.6 10.5 13.6 6 S16.6 1.5 18.4 6" />
      </svg>
    </button>
  );
}