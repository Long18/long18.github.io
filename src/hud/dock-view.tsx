import type { CSSProperties, MouseEvent, ReactNode } from 'react';

import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import { visitorText } from '../i18n/visitor-messages';

export type DockMenuId = 'about' | 'projects' | 'resume' | 'versions' | 'sign-in';

const MENU = [
  ['hud.dock.menu.about', 'about'],
  ['hud.dock.menu.projects', 'projects'],
  ['hud.dock.menu.resume', 'resume'],
  ['hud.dock.menu.earlierVersions', 'versions'],
] as const;

function menuHref(locale: Locale, id: DockMenuId, resumeUrl: string | null, signedIn: boolean): string {
  const prefix = locale === 'vi' ? '/vi' : '';
  if (id === 'projects') return `${prefix}/projects/`;
  if (id === 'versions') return `${prefix}/versions/`;
  if (id === 'about') return `${prefix}/about/`;
  if (id === 'sign-in') return signedIn ? `${prefix}/me/` : `${prefix}/sign-in/`;
  // Without a PDF the résumé is About's quest log.
  return resumeUrl ?? `${prefix}/about/#resume`;
}

type DockViewProps = {
  locale: Locale;
  email: string;
  resumeUrl: string | null;
  menuOpen: boolean;
  onToggleMenu: () => void;
  onCloseMenu: () => void;
  /** Where the owner's mark leads; the experience jumps to its start instead (onMark). */
  markHref: string;
  onMark?: (event: MouseEvent<HTMLAnchorElement>) => void;
  /** The menu item of the page on screen, marked as current. */
  current?: DockMenuId;
  /** The last item reads "Your progress" instead of "Sign in" (D66). */
  signedIn?: boolean;
  /** Draws a menu link; the experience uses the router's link, a plain page a plain anchor. */
  renderLink?: (href: string, label: ReactNode, onClick: () => void, current: boolean) => ReactNode;
};

function anchor(href: string, label: ReactNode, onClick: () => void, current: boolean): ReactNode {
  return (
    <a href={href} onClick={onClick} aria-current={current ? 'page' : undefined}>
      {label}
    </a>
  );
}

/** The dock as drawn: the owner's mark, the email pill, the menu button and the menu. State comes from the caller. */
export function DockView({
  locale,
  email,
  resumeUrl,
  menuOpen,
  onToggleMenu,
  onCloseMenu,
  markHref,
  onMark,
  current,
  signedIn = false,
  renderLink = anchor,
}: DockViewProps) {
  const items: [DockMenuId, string][] = [
    ...MENU.map(([key, id]): [DockMenuId, string] => [id, translate(locale, key)]),
    ['sign-in', visitorText(locale, signedIn ? 'menu.progress' : 'menu.signIn')],
  ];
  return (
    <div className="dock ink-card">
      <ul className="dock__menu" id="dock-menu">
        {items.map(([id, label], i) => (
          <li key={id} style={{ '--i': i } as CSSProperties} data-track-id={`dock-${id}`} data-track-event="nav_click">
            {renderLink(menuHref(locale, id, resumeUrl, signedIn), label, onCloseMenu, current === id)}
          </li>
        ))}
      </ul>
      <div className="dock__row">
        <a
          className="dock__round dock__mark ink-pill"
          href={markHref}
          data-track-id="dock-mark"
          aria-label={translate(locale, 'hud.dock.mark.aria')}
          onClick={onMark}
        >
          <img className="dock__logo" src={`${import.meta.env.BASE_URL}icons/icon-192.png`} width={48} height={48} alt="" />
        </a>
        <a className="dock__cta ink-pill" href={`mailto:${email}`} data-track-id="dock-email" data-track-event="contact_opened">
          {translate(locale, 'hud.dock.cta')}
        </a>
        <button
          className="dock__round dock__menu-button ink-pill"
          type="button"
          aria-label={translate(locale, 'hud.dock.menu.aria')}
          aria-expanded={menuOpen}
          aria-controls="dock-menu"
          data-track-id={menuOpen ? undefined : 'dock-menu'}
          data-track-event="menu_opened"
          onClick={onToggleMenu}
        >
          <span className="dock__bars" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>
    </div>
  );
}
