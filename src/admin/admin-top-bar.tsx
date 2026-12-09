import { useState } from 'react';
import { useLogout } from '@refinedev/core';
import { NavLink } from 'react-router';
import { Menu } from 'runeicons-react';

import { adminText } from './admin-text';
import { AdminDensitySwitch } from './admin-density-switch';
import { AdminOwnerMenu } from './shell/admin-owner-menu';
import { useOwnerProfile } from './shell/use-owner-profile';

const sectionLinks = [
  { to: '/admin', label: adminText.sections.overview, end: true },
  { to: '/admin/projects', label: adminText.sections.projects, end: false },
  { to: '/admin/media', label: adminText.sections.media, end: false },
  { to: '/admin/about', label: adminText.sections.about, end: false },
  { to: '/admin/story', label: adminText.sections.story, end: false },
  { to: '/admin/insights', label: adminText.sections.insights, end: false },
  { to: '/admin/game-design', label: adminText.sections.gameDesign, end: false },
] as const;

function SectionNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <>
      {sectionLinks.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} onClick={onNavigate}>
          {label}
        </NavLink>
      ))}
    </>
  );
}

export function AdminTopBar() {
  const { mutate: logout, isPending } = useLogout();
  const { displayName, avatarUrl } = useOwnerProfile();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <nav className="adm-bar" aria-label={adminText.brandTitle}>
        <div className="adm-bar__actions">
          <button
            className="icon-btn adm-bar__menu"
            type="button"
            aria-expanded={menuOpen}
            aria-label={adminText.openAdminMenu}
            onClick={() => setMenuOpen(true)}
          >
            <Menu aria-hidden />
          </button>
          <a className="adm-bar__brand" href="/admin">
            <b>{adminText.brandMark}</b> {adminText.brandTitle}
          </a>
        </div>
        <div className="adm-bar__nav">
          <SectionNav />
        </div>
        <div className="adm-bar__actions">
          <AdminDensitySwitch />
          <AdminOwnerMenu displayName={displayName} avatarUrl={avatarUrl} />
          <a className="btn btn--sm" href="/">
            {adminText.backToSite}
          </a>
        </div>
      </nav>
      {menuOpen ? (
        <>
          <button
            className="adm-scrim"
            type="button"
            aria-label={adminText.openAdminMenu}
            onClick={() => setMenuOpen(false)}
          />
          <div className="adm-sheet">
            <a className="adm-bar__brand" href="/admin" style={{ marginBottom: 'var(--space-3)' }}>
              <b>{adminText.brandMark}</b> {adminText.brandTitle}
            </a>
            <SectionNav onNavigate={() => setMenuOpen(false)} />
            <div className="adm-sheet__foot muted">
              {adminText.signedInAsOwner}
              {' · '}
              <button
                type="button"
                className="adm-text-btn"
                disabled={isPending}
                onClick={() => logout()}
              >
                {adminText.signOut}
              </button>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}