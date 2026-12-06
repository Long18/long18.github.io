import { RULER_MARKS } from '@long18/engine-core/segments';
import type { Locale } from '../i18n/messages';
import { stageLabel, translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { rulerProgress } from './hud-view';

type HudRulerProps = { locale: Locale };

const MARKS = [0, 0.2, 0.45, 0.7, 0.95];

export function HudRuler({ locale }: HudRulerProps) {
  const stageIndex = useExperienceStore((state) => state.snapshot.stageIndex);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);
  const send = useExperienceStore((state) => state.send);
  const progress = rulerProgress(stageIndex, localProgress, RULER_MARKS);

  return (
    <nav
      className="ruler"
      aria-label={translate(locale, 'hud.ruler.aria')}
      style={{ ['--ruler-ticks' as string]: 120, ['--ruler-progress' as string]: progress }}
    >
      <div className="ruler__track ink-label" aria-hidden="true">
        {MARKS.map((at, index) => (
          <span key={at} className="ruler__major" style={{ ['--at' as string]: at }}>
            {stageLabel(locale, index)}
          </span>
        ))}
      </div>
      <div className="ruler__indicator" aria-hidden="true" />
      <div className="ruler__nav">
        {MARKS.map((at, index) => (
          <button
            key={at}
            className="ruler__jump"
            type="button"
            aria-current={index === stageIndex ? 'step' : undefined}
            onClick={() => send({ type: 'jumpTo', stageId: String(index + 1) })}
          >
            {stageLabel(locale, index)}
          </button>
        ))}
      </div>
    </nav>
  );
}
