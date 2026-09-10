import { STAGES } from '../../content/stages';
import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { rulerTicks } from './ruler-ticks';

export type HudTimelineProps = {
  store: EngineStore;
  locale: Locale;
};

function barFill(
  index: number,
  stageIndex: number,
  localProgress: number,
): number {
  if (index < stageIndex) return 1;
  if (index > stageIndex) return 0;
  return localProgress;
}

export function HudTimeline({ store, locale }: HudTimelineProps) {
  const stageIndex = useSnapshot(store, (s) => s.stageIndex);
  const localProgress = useSnapshot(store, (s) => s.localProgress);
  const layout = rulerTicks(STAGES, true);
  const active = STAGES[stageIndex];
  const title = active ? active.title[locale] : '';

  return (
    <div
      className="pointer-events-auto flex items-center gap-2"
      role="group"
      aria-label={t(locale, 'hud.timeline.aria')}
    >
      <div className="flex h-3 min-h-[var(--hud-control)] flex-1 items-center gap-1">
        {layout.bars.map((bar, index) => {
          const fill = barFill(index, stageIndex, localProgress);
          return (
            <span
              key={bar.stageId}
              className="relative h-full min-w-2 flex-1 overflow-hidden rounded-[var(--radius-pill)] bg-[var(--hud-line)]"
              style={{ flexGrow: bar.weight }}
              aria-hidden="true"
            >
              <span
                className="absolute inset-y-0 left-0 bg-[var(--hud-fg)]"
                style={{ width: `${fill * 100}%` }}
              />
            </span>
          );
        })}
      </div>
      <span className="min-h-[var(--hud-control)] shrink-0 content-center font-[family-name:var(--font-label)] text-[0.625rem] tracking-[var(--tracking-nav)] whitespace-nowrap text-[var(--hud-fg)] uppercase">
        {title}
      </span>
    </div>
  );
}