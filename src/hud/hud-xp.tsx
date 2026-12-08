import type { Locale } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { XpPill } from './xp-pill';

/** The XP pill while the experience runs; hidden on the loader and the first gate. */
export function HudXp({ locale }: { locale: Locale }) {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  if (phase !== 'running' && phase !== 'jumping') return null;
  return <XpPill locale={locale} />;
}
