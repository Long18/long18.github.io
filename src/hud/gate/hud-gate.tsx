import type { KeyboardEvent } from 'react';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { gateAriaKey, gateLabelKey } from './gate-label-key';
import { HudGateDraw } from './hud-gate-draw';
import { HudGateTip } from './hud-gate-tip';
import { GATE_RING_CIRCUMFERENCE, gateRingDashOffset } from './gate-ring';

export type HudGateProps = {
  store: EngineStore;
  locale: Locale;
};

function holdKey(event: KeyboardEvent): boolean {
  return event.key === ' ' || event.key === 'Enter';
}

export function HudGate({ store, locale }: HudGateProps) {
  const gate = useSnapshot(store, (s) => s.gate);
  const stageIndex = useSnapshot(store, (s) => s.stageIndex);

  if (!gate?.shown) return null;

  const beginHold = () => store.dispatch({ type: 'holdStart' });
  const endHold = () => store.dispatch({ type: 'holdEnd' });

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!holdKey(event) || event.repeat) return;
    event.preventDefault();
    beginHold();
  };

  const onKeyUp = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!holdKey(event)) return;
    event.preventDefault();
    endHold();
  };

  const opening = stageIndex === 0;
  const dashOffset = gateRingDashOffset(gate.holdProgress, gate.strokeProgress);
  const ringAnswer = opening && gate.strokeNearComplete;
  const aria = t(locale, gateAriaKey(stageIndex));
  const label = t(locale, gateLabelKey(stageIndex));

  return (
    <div
      className="pointer-events-auto absolute top-1/2 left-1/2 size-[var(--gate-size)] -translate-x-1/2 -translate-y-1/2"
      data-holding={gate.holding ? 'true' : 'false'}
      data-stroke-near={ringAnswer ? 'true' : 'false'}
    >
      {opening ? (
        <>
          <HudGateDraw store={store} />
          <HudGateTip store={store} locale={locale} opening />
        </>
      ) : null}
      <svg
        className="pointer-events-none absolute top-1/2 left-1/2 h-[124%] w-[124%] -translate-x-1/2 -translate-y-1/2 -rotate-90 overflow-visible"
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="none"
          className={
            ringAnswer
              ? 'origin-center scale-105 stroke-[var(--hud-fg)] transition-[stroke-dashoffset] duration-150'
              : 'stroke-[var(--hud-fg)]'
          }
          strokeWidth={4}
          strokeLinecap="round"
          strokeDasharray={GATE_RING_CIRCUMFERENCE}
          strokeDashoffset={dashOffset}
        />
      </svg>
      <button
        type="button"
        className={`absolute inset-0 z-10 touch-none select-none rounded-full border border-[var(--hud-line-strong)] bg-[radial-gradient(circle,transparent_0_26%,var(--hud-fg)_50%,transparent_78%)] transition-transform duration-200 after:absolute after:inset-[-30px] after:rounded-full after:content-[''] hover:scale-105 active:scale-95`}
        aria-label={aria}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          beginHold();
        }}
        onPointerUp={endHold}
        onPointerCancel={endHold}
        onLostPointerCapture={endHold}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
      />
      <div
        className="pointer-events-none absolute top-1/2 left-[calc(100%+22px)] w-max -translate-y-1/2 whitespace-pre-line font-[family-name:var(--font-label)] text-[1.125rem] leading-[1.05] font-bold text-[var(--hud-fg)] uppercase"
        aria-hidden="true"
      >
        {label}
      </div>
    </div>
  );
}