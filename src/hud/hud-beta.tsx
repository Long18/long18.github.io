import { translate, type Locale } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

/** Zero's beta note: a small glass pill above the dock while the dock shows. */
export function HudBeta({ locale }: { locale: Locale }) {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  if (phase !== 'running' && phase !== 'jumping') return null;
  return (
    <p className="hud-beta" role="status">
      {translate(locale, 'hud.beta.note')}
      <a className="hud-beta__link" href="https://learnwithzero.com/" target="_blank" rel="noopener noreferrer">
        {translate(locale, 'hud.beta.start')}
      </a>
    </p>
  );
}
