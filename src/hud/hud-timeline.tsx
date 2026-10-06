import { SEGMENTS } from '../engine/core/segments';
import type { Locale } from '../i18n/messages';
import { stageLabel } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

type HudTimelineProps = { locale: Locale };

export function HudTimeline({ locale }: HudTimelineProps) {
  const stageIndex = useExperienceStore((state) => state.snapshot.stageIndex);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);

  return (
    <div className="timeline" aria-hidden="true">
      <div className="timeline__bars">
        {SEGMENTS.map((segment, index) => {
          const fill = index < stageIndex ? 1 : index === stageIndex ? localProgress : 0;
          return (
            <span key={segment.id} className="timeline__bar" style={{ ['--fill' as string]: fill }}>
              <span />
            </span>
          );
        })}
      </div>
      <span className="timeline__count">{stageLabel(locale, stageIndex)}</span>
    </div>
  );
}
