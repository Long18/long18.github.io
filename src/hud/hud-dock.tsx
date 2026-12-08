import { Link } from 'react-router';

import { trackEvent } from '../analytics/track';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { Locale } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { useVisitorStore } from '../store/visitor-store';
import { DockView } from './dock-view';

type HudDockProps = { locale: Locale };

export function HudDock({ locale }: HudDockProps) {
  const menuOpen = useExperienceStore((state) => state.menuOpen);
  const toggleMenu = useExperienceStore((state) => state.toggleMenu);
  const closeMenu = useExperienceStore((state) => state.closeMenu);
  const send = useExperienceStore((state) => state.send);
  const profile = loadSnapshot(locale).profile;
  const signedIn = useVisitorStore((state) => state.user !== null);

  return (
    <DockView
      locale={locale}
      email={profile.email}
      resumeUrl={profile.resume_url}
      menuOpen={menuOpen}
      onToggleMenu={toggleMenu}
      onCloseMenu={closeMenu}
      signedIn={signedIn}
      markHref="#start"
      onMark={(event) => {
        event.preventDefault();
        trackEvent({ event_name: 'stage_jumped', event_category: 'experience', properties: { to_stage: '1', source: 'dock' } });
        send({ type: 'jumpTo', stageId: '1' });
      }}
      renderLink={(href, label, onClick) => (
        <Link to={href} onClick={onClick}>
          {label}
        </Link>
      )}
    />
  );
}
