import { useState } from 'react';
import { useGetIdentity, useLogout } from '@refinedev/core';
import { NavLink } from 'react-router';

import { adminText } from './admin-text';
import { AdminDensitySwitch } from './admin-density-switch';

const sectionLinks = [
  { to: '/admin', label: adminText.sections.overview, end: true },
  { to: '/admin/projects', label: adminText.sections.projects, end: false },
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
  const { data: identity } = useGetIdentity<{ email?: string }>();
  const { mutate: logout, isPending } = useLogout();
  const [menuOpen, setMenuOpen] = useState(false);
  const who = identity?.email ?? 'William';
  const mark = who.trim().charAt(0).toUpperCase() || 'W';

  return (
    <>
      <nav className="adm-bar" aria-label={adminText.brandTitle}>
        <div className="adm-bar__actions">
          <button
            className="adm-bar__menu"
            type="button"
            aria-expanded={menuOpen}
            aria-label={adminText.sectionsMenu}
            onClick={() => setMenuOpen(true)}
          >
            ☰
          </button>
          <a className="adm-bar__brand" href="/admin">
            <b>L</b> {adminText.brandTitle}
          </a>
        </div>
        <div className="adm-bar__nav">
          <SectionNav />
        </div>
        <div className="adm-bar__actions">
          <div data-density-toggle>
            <AdminDensitySwitch />
          </div>
          <span className="adm-bar__who">
            <b className="adm-avatar">{mark}</b>
            <span>{who}</span>
          </span>
          <a className="adm-text-btn" href="/">
            {adminText.backToSite}
          </a>
        </div>
      </nav>
      {menuOpen ? (
        <>
          <button className="adm-scrim" type="button" aria-label={adminText.sectionsMenu} onClick={() => setMenuOpen(false)} />
          <div className="adm-sheet">
            <a className="adm-bar__brand" href="/admin">
              <b>L</b> {adminText.brandTitle}
            </a>
            <SectionNav onNavigate={() => setMenuOpen(false)} />
            <div className="adm-sheet__foot">
              <button className="adm-text-btn" type="button" disabled={isPending} onClick={() => logout()}>
                {adminText.signOut}
              </button>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}
