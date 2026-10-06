import type { CSSProperties } from 'react';

import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

type HudGateProps = { locale: Locale };

export function HudGate({ locale }: HudGateProps) {
  const gate = useExperienceStore((state) => state.snapshot.gate);
  const send = useExperienceStore((state) => state.send);
  const style = { '--hold': gate?.holdProgress ?? 0 } as CSSProperties;

  return (
    <div className="gate" data-hold-ms="1500" data-holding={gate?.holding ? 'true' : undefined} style={style}>
      <svg className="gate__ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" />
      </svg>
      <button
        className="gate__button"
        type="button"
        aria-label={translate(locale, 'hud.gate.ariaContinue')}
        onPointerDown={() => send({ type: 'holdStart' })}
        onPointerUp={() => send({ type: 'holdEnd' })}
        onPointerCancel={() => send({ type: 'holdEnd' })}
        onKeyDown={(event) => {
          if (event.key === ' ' || event.key === 'Enter') {
            event.preventDefault();
            send({ type: 'holdStart' });
          }
        }}
        onKeyUp={(event) => {
          if (event.key === ' ' || event.key === 'Enter') send({ type: 'holdEnd' });
        }}
      />
      <div className="gate__label" aria-hidden="true">
        {translate(locale, 'hud.gate.labelContinue')}
      </div>
    </div>
  );
}
