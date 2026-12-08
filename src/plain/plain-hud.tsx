import { useState } from 'react';
import { ArrowLeft } from 'runeicons-react';

import { trackEvent } from '../analytics/track';
import type { ResolvedProfile } from '../content/snapshot/snapshot-types';
import { DockView, type DockMenuId } from '../hud/dock-view';
import { XpPill } from '../hud/xp-pill';
import { useVisitorStore } from '../store/visitor-store';
import { translate } from '../i18n/messages';
import { alternatePath, type PlainPage } from './plain-page-list';
import { writeStoredLocale } from '../i18n';
import '../styles/zero-page-hud.css';

/**
 * The experience's HUD over a dark plain page (D53): back to the experience top left, the other language top right,
 * and the same dock and menu at the bottom. Plain anchors only, so the prerendered page works without scripts.
 */
export function PlainHud({ page, profile }: { page: PlainPage; profile: ResolvedProfile }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const signedIn = useVisitorStore((state) => state.user !== null);
  const { locale } = page;
  const nextLocale = locale === 'vi' ? 'en' : 'vi';
  const handleLanguageSwitch = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    trackEvent({ event_name: 'language_switched', event_category: 'preference', properties: { from: locale, to: nextLocale } });
    writeStoredLocale(nextLocale);
    window.location.href = alternatePath(page);
  };
  return (
    <div className="hud plain-hud" data-state={menuOpen ? 'menu' : 'running'}>
      <div className="hud__top-left">
        <a data-track-id="plain-experience" className="hud-pill ink-pill plain-hud__back" href="/">
          <ArrowLeft aria-hidden="true" size={16} />
          {translate(locale, 'plain.experience')}
        </a>
      </div>
      <div className="hud__top-right">
        <XpPill locale={locale} />
        <a
          className="hud-pill ink-pill plain-hud__language"
          href={alternatePath(page)}
          aria-label={translate(locale, locale === 'en' ? 'hud.language.ariaEn' : 'hud.language.ariaVi')}
          onClick={handleLanguageSwitch}
        >
          {translate(locale, locale === 'en' ? 'hud.language.current.en' : 'hud.language.current.vi')}{' '}
          <span className="hud-pill__muted">
            / {translate(locale, locale === 'en' ? 'hud.language.other.en' : 'hud.language.other.vi')}
          </span>
        </a>
      </div>
      <DockView
        locale={locale}
        email={profile.email}
        resumeUrl={profile.resume_url}
        menuOpen={menuOpen}
        onToggleMenu={() => setMenuOpen((open) => !open)}
        onCloseMenu={() => setMenuOpen(false)}
        signedIn={signedIn}
        markHref="/"
        current={page.routeId as DockMenuId}
      />
    </div>
  );
}
