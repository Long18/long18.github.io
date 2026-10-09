import type { CSSProperties } from 'react';

import { stageCopy } from '../content/stage-copy';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { gateFill } from './gate-meter';

type HudGateProps = { locale: Locale };

const isHoldKey = (key: string) => key === ' ' || key === 'Enter';

/** Hold pill: a yellow fill grows with core's hold progress. Pointer, Space and Enter all hold. */
export function HudGate({ locale }: HudGateProps) {
  const gate = useExperienceStore((state) => state.snapshot.gate);
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const send = useExperienceStore((state) => state.send);
  const fill = gateFill(gate?.holdProgress ?? 0, gate?.holding ?? false);
  const label =
    phase === 'gate'
      ? (stageCopy(loadSnapshot(locale), locale, 'press-start')['hold-label'] ?? '')
      : translate(locale, 'hud.gate.ariaContinue');

  return (
    <div className="gate" data-holding={gate?.holding ? 'true' : undefined} style={{ '--hold': fill } as CSSProperties}>
      <button
        className="gate__pill ink-pill"
        type="button"
        aria-label={label}
        data-pressed={gate?.holding ? '' : undefined}
        onPointerDown={() => send({ type: 'holdStart' })}
        onPointerUp={() => send({ type: 'holdEnd' })}
        onPointerCancel={() => send({ type: 'holdEnd' })}
        onPointerLeave={() => send({ type: 'holdEnd' })}
        onKeyDown={(event) => {
          if (!isHoldKey(event.key)) return;
          event.preventDefault();
          if (!event.repeat) send({ type: 'holdStart' });
        }}
        onKeyUp={(event) => {
          if (isHoldKey(event.key)) send({ type: 'holdEnd' });
        }}
      >
        <span className="gate__fill" aria-hidden="true" />
        <span className="gate__text" aria-hidden="true">
          {label}
        </span>
      </button>
    </div>
  );
}
