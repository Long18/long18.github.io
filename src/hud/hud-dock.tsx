import { Link } from 'react-router';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

type HudDockProps = { locale: Locale };

const MENU = [
  ['hud.dock.menu.about', 'about'],
  ['hud.dock.menu.projects', 'projects'],
  ['hud.dock.menu.resume', 'resume'],
  ['hud.dock.menu.earlierVersions', 'versions'],
] as const;

function menuHref(locale: Locale, id: (typeof MENU)[number][1], resumeUrl: string | null): string {
  const prefix = locale === 'vi' ? '/vi' : '';
  if (id === 'projects') return `${prefix}/projects/`;
  if (id === 'versions') return `${prefix}/versions/`;
  return resumeUrl && id === 'resume' ? resumeUrl : `${prefix}/about/`;
}

export function HudDock({ locale }: HudDockProps) {
  const menuOpen = useExperienceStore((state) => state.menuOpen);
  const toggleMenu = useExperienceStore((state) => state.toggleMenu);
  const closeMenu = useExperienceStore((state) => state.closeMenu);
  const send = useExperienceStore((state) => state.send);
  const resumeUrl = loadSnapshot(locale).profile.resume_url;

  return (
    <div className="dock ink-card">
      <ul className="dock__menu" id="dock-menu">
        {MENU.map(([key, id]) => (
          <li key={id}>
            <Link to={menuHref(locale, id, resumeUrl)} onClick={closeMenu}>
              {translate(locale, key)}
            </Link>
          </li>
        ))}
      </ul>
      <div className="dock__row">
        <a
          className="dock__round dock__mark ink-pill"
          href="#start"
          aria-label={translate(locale, 'hud.dock.mark.aria')}
          onClick={(event) => {
            event.preventDefault();
            send({ type: 'jumpTo', stageId: '1' });
          }}
        >
          <img className="dock__logo" src={`${import.meta.env.BASE_URL}assets/zero/ui/zero_icon.jpg`} width={48} height={48} alt="" />
        </a>
        <a className="dock__cta ink-pill" href={`mailto:${loadSnapshot(locale).profile.email}`}>
          {translate(locale, 'hud.dock.cta')}
        </a>
        <button
          className="dock__round dock__menu-button ink-pill"
          type="button"
          aria-label={translate(locale, 'hud.dock.menu.aria')}
          aria-expanded={menuOpen}
          aria-controls="dock-menu"
          onClick={toggleMenu}
        >
          <svg
            width="18"
            height="12"
            viewBox="0 0 18 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M2 3h14M2 9h14" />
          </svg>
        </button>
      </div>
    </div>
  );
}
