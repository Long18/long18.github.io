import { useGetIdentity, useLogout } from '@refinedev/core';
import { NavLink } from 'react-router';

import { adminText } from './admin-text';

const sectionLinks = [
  { to: '/admin', label: adminText.sections.overview, end: true },
  { to: '/admin/projects', label: adminText.sections.projects, end: false },
  { to: '/admin/about', label: adminText.sections.about, end: false },
  { to: '/admin/story', label: adminText.sections.story, end: false },
] as const;

const linkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded px-3 py-1.5 text-sm transition-colors',
    isActive ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-100',
  ].join(' ');

export function AdminTopBar() {
  const { data: identity } = useGetIdentity<{ email?: string }>();
  const { mutate: logout, isPending } = useLogout();

  return (
    <header className="sticky top-0 z-10 border-b border-zinc-800 bg-zinc-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <a href="/admin" className="flex items-center gap-2 text-sm font-medium text-white">
          <img
            src="/favicon.ico"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded object-cover"
          />
          {adminText.brandTitle}
        </a>
        <nav className="flex flex-wrap items-center gap-1">
          {sectionLinks.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end} className={linkClass}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-wrap items-center gap-3">
          {identity?.email ? (
            <span className="text-sm text-zinc-400">{identity.email}</span>
          ) : null}
          <button
            type="button"
            disabled={isPending}
            onClick={() => logout()}
            className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900 disabled:opacity-60"
          >
            {adminText.signOut}
          </button>
          <a
            href="/"
            className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900"
          >
            {adminText.backToSite}
          </a>
        </div>
      </div>
    </header>
  );
}