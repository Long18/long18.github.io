import { useState } from 'react';

import { STAGES } from '../../content/stages';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { HudRulerTip } from './hud-ruler-tip';
import { readRulerTipUsed, recordRulerTipUsed } from './ruler-tip-policy';
import { rulerTicks } from './ruler-ticks';
import { formatJumpingLabel, formatStageLabel } from './stage-label';

export type HudRulerProps = {
  store: EngineStore;
  locale: Locale;
  menuOpen: boolean;
};

export function HudRuler({ store, locale, menuOpen }: HudRulerProps) {
  const [rulerTipUsed, setRulerTipUsed] = useState(() =>
    typeof sessionStorage !== 'undefined'
      ? readRulerTipUsed(sessionStorage)
      : false,
  );

  const jumpToStage = (stageId: string) => {
    if (!rulerTipUsed && typeof sessionStorage !== 'undefined') {
      recordRulerTipUsed(sessionStorage);
      setRulerTipUsed(true);
    }
    store.dispatch({ type: 'jumpTo', stageId });
  };
  const totalProgress = useSnapshot(store, (s) => s.totalProgress);
  const stageId = useSnapshot(store, (s) => s.stageId);
  const phase = useSnapshot(store, (s) => s.phase);
  const layout = rulerTicks(STAGES, false);
  const jumpIndex = layout.jumpStageIds.indexOf(stageId);
  const activeLevel =
    jumpIndex >= 0
      ? layout.majors.find((m) => m.stageId === stageId)?.level ?? ''
      : '';

  const trackWidth = layout.tickCount * layout.tickGapPx;
  const jumping =
    phase === 'jumping' && activeLevel
      ? formatJumpingLabel(locale, activeLevel)
      : null;

  return (
    <nav
      className="group pointer-events-auto absolute top-[var(--hud-inset-y)] left-1/2 h-[3.75rem] w-[var(--ruler-width)] min-w-[var(--hud-control)] -translate-x-1/2 [mask-image:linear-gradient(90deg,transparent_0%,#000_8%_92%,transparent_100%)] focus-within:[mask-image:none] hover:[mask-image:none] relative"
      aria-label={t(locale, 'hud.ruler.aria')}
    >
      <HudRulerTip
        store={store}
        locale={locale}
        menuOpen={menuOpen}
        controlUsed={rulerTipUsed}
      />
      {jumping ? (
        <span className="sr-only" role="status" aria-live="polite">
          {jumping}
        </span>
      ) : null}
      <div
        className="absolute top-0 left-1/2 h-full bg-[repeating-linear-gradient(90deg,var(--hud-line)_0_1px,transparent_1px_var(--ruler-tick-gap))] bg-size-[100%_9px] bg-no-repeat transition-opacity duration-200 group-focus-within:opacity-0 group-hover:opacity-0"
        style={{
          width: trackWidth,
          transform: `translate(calc(${totalProgress} * -100%), 0)`,
        }}
        aria-hidden="true"
      >
        {layout.majors
          .filter((major) => major.stageId === stageId)
          .map((major) => (
            <span
              key={major.stageId}
              className="ruler-track__major--solo absolute top-0 left-[calc(var(--at)*100%)] grid -translate-x-1/2 justify-items-center gap-[3px] font-[family-name:var(--font-label)] text-[0.625rem] tracking-[var(--tracking-nav)] whitespace-nowrap uppercase before:h-[18px] before:w-px before:bg-[var(--hud-line-strong)] before:content-['']"
              style={{ '--at': major.at } as React.CSSProperties}
            >
              {formatStageLabel(locale, major.level)}
            </span>
          ))}
      </div>
      <div
        className="absolute top-0 left-1/2 h-[18px] w-0.5 -translate-x-1/2 bg-[var(--hud-fg)] transition-opacity duration-200 group-focus-within:opacity-0 group-hover:opacity-0"
        aria-hidden="true"
      />
      <div className="pointer-events-none absolute top-0 left-1/2 flex gap-[26px] -translate-x-1/2 opacity-0 transition-opacity duration-200 group-focus-within:pointer-events-auto group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:opacity-100">
        {layout.majors.map((major) => {
          const current = major.stageId === stageId;
          return (
            <button
              key={major.stageId}
              type="button"
              className="grid min-h-[var(--hud-control)] min-w-[var(--hud-control)] cursor-pointer justify-items-center gap-2 font-[family-name:var(--font-label)] text-[0.625rem] tracking-[var(--tracking-nav)] text-[var(--hud-fg-muted)] uppercase transition-colors duration-200 after:h-px after:w-7 after:bg-[var(--hud-line-strong)] after:transition-all after:duration-200 after:content-[''] hover:text-[var(--hud-fg)] hover:after:w-10 hover:after:bg-[var(--hud-fg)] aria-current:text-[var(--hud-fg)] aria-current:after:w-10 aria-current:after:bg-[var(--hud-fg)] aria-current:step:after:h-0.5"
              aria-current={current ? 'step' : undefined}
              aria-label={formatStageLabel(locale, major.level)}
              onClick={() => jumpToStage(major.stageId)}
            >
              {formatStageLabel(locale, major.level)}
            </button>
          );
        })}
      </div>
    </nav>
  );
}