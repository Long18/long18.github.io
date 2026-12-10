import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router';

import { AdminDensitySwitch } from '../admin-density-switch';
import { adminText } from '../admin-text';
import { AdminOwnerMenu } from './admin-owner-menu';
import { scrollActiveTabToCenter } from './center-active-tab';
import { sectionLinks } from './section-links';
import { useOwnerProfile } from './use-owner-profile';

/** Section routes as one chrome tab strip — no duplicate sidebar nav (D84). */
export function AdminChrome() {
  const { displayName, avatarUrl } = useOwnerProfile();
  const location = useLocation();
  const tabsRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const nav = tabsRef.current;
    if (!nav) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // After the route paints aria-current on the new tab.
    const id = window.requestAnimationFrame(() => {
      scrollActiveTabToCenter(nav, reduce ? 'auto' : 'smooth');
    });
    return () => window.cancelAnimationFrame(id);
  }, [location.pathname]);

  return (
    <header className="adm-chrome" aria-label={adminText.brandTitle}>
      <nav ref={tabsRef} className="adm-chrome__tabs" aria-label={adminText.chromeTabs}>
        {sectionLinks.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end} className="adm-chrome__tab">
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="adm-chrome__actions">
        <AdminDensitySwitch />
        <AdminOwnerMenu displayName={displayName} avatarUrl={avatarUrl} />
        <a className="btn btn--sm" href="/">
          {adminText.backToSite}
        </a>
      </div>
    </header>
  );
}
