import { trackEvent } from '../analytics/track';
import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

type HudSoundProps = { locale: Locale };

export function HudSound({ locale }: HudSoundProps) {
  const soundOn = useExperienceStore((state) => state.snapshot.soundOn);
  const send = useExperienceStore((state) => state.send);

  return (
    <div className="hud__top-left">
      <button
        className="hud-button hud-audio ink-pill"
        type="button"
        aria-label={translate(locale, 'hud.sound.label')}
        aria-pressed={soundOn}
        onClick={() => {
          trackEvent({ event_name: 'sound_toggled', event_category: 'preference', properties: { on: !soundOn } });
          send({ type: 'setSound', on: !soundOn });
        }}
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
          <path className="hud-audio__line" d="M1.6 6 H18.4" />
          <path
            className="hud-audio__wave"
            d="M1.6 6 C3.6 1.5 5.6 1.5 7.6 6 S11.6 10.5 13.6 6 S16.6 1.5 18.4 6"
          />
        </svg>
      </button>
    </div>
  );
}
