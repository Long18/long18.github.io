import { SEGMENTS } from '@long18/engine-core/segments';
import type { Locale } from '../i18n/messages';
import { stageLabel } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

type HudTimelineProps = { locale: Locale };

export function HudTimeline({ locale }: HudTimelineProps) {
  const stageIndex = useExperienceStore((state) => state.snapshot.stageIndex);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);

  return (
    <div className="hud-timeline" aria-hidden="true">
      <div className="hud-timeline__bars">
        {SEGMENTS.map((segment, index) => {
          const fill = index < stageIndex ? 1 : index === stageIndex ? localProgress : 0;
          return (
            <span key={segment.id} className="hud-timeline__bar" style={{ ['--fill' as string]: fill }}>
              <span />
            </span>
          );
        })}
      </div>
      <span className="hud-timeline__count">{stageLabel(locale, stageIndex)}</span>
    </div>
  );
}
