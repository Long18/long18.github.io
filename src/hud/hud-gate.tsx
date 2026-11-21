import { useMemo, type CSSProperties } from 'react';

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
  const fill = gateFill(gate?.holdProgress ?? 0);
  const atStart = phase === 'gate';
  // Memoized: the pill re-renders every hold frame; the copy only changes with locale and phase.
  const { label, aria } = useMemo(() => {
    const start = stageCopy(loadSnapshot(locale), locale, 'press-start')['hold-label'] ?? '';
    return atStart
      ? { label: start, aria: start }
      : { label: translate(locale, 'hud.gate.holdContinue'), aria: translate(locale, 'hud.gate.ariaContinue') };
  }, [locale, atStart]);

  if (atStart) return null; // the opening gate is the drawn circle (ZeroGate)
  return (
    <div className="gate" data-holding={gate?.holding ? 'true' : undefined} style={{ '--hold': fill } as CSSProperties}>
      <button
        className="gate__pill"
        type="button"
        aria-label={aria}
        data-pressed={gate?.holding ? '' : undefined}
        onPointerDown={() => send({ type: 'holdStart' })}
        onPointerUp={() => send({ type: 'holdEnd' })}
        onPointerCancel={() => send({ type: 'holdEnd' })}
        onPointerLeave={() => send({ type: 'holdEnd' })}
        onBlur={() => send({ type: 'holdEnd' })}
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
        {/* Zero's progress ring: r 46 in a 100 box, from 12 o'clock, clockwise */}
        <svg className="gate__ring" viewBox="0 0 100 100" aria-hidden="true">
          <circle cx="50" cy="50" r="46" pathLength="1" style={{ strokeDashoffset: 1 - fill }} />
        </svg>
        <span className="gate__text" aria-hidden="true">
          {label}
        </span>
      </button>
    </div>
  );
}
