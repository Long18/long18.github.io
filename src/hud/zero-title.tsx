import { translate, type Locale } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

/** The page's first sight after the circle: a white field and a script title that lifts away as the scroll starts. */
export function ZeroTitle({ locale }: { locale: Locale }) {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const stage = useExperienceStore((state) => state.snapshot.stageId);
  const local = useExperienceStore((state) => state.snapshot.localProgress);
  if (phase !== 'running' || stage !== '1') return null;
  const away = Math.min(1, Math.max(0, local / 0.1));
  return (
    <div className="ztitle" style={{ opacity: 1 - away }} aria-hidden="true">
      <p className="ztitle__line">
        <span className="ztitle__lead">{translate(locale, 'hud.intro.lead')}</span>
        <span className="ztitle__name">{translate(locale, 'hud.intro.name')}</span>
      </p>
    </div>
  );
}
