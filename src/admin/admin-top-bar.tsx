import { useGetIdentity, useLogout } from '@refinedev/core';
import { NavLink } from 'react-router';
import { ListFilter } from 'runeicons-react';

import { Button } from '../components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../components/ui/sheet';
import { cn } from '../lib/utils';

import { AdminDensitySwitch } from './admin-density-switch';
import { adminText } from './admin-text';
import { useIsMobileAdmin } from './hooks/use-is-mobile-admin';
import { useScrolled } from './hooks/use-scrolled';

const sectionLinks = [
  { to: '/admin', label: adminText.sections.overview, end: true },
  { to: '/admin/projects', label: adminText.sections.projects, end: false },
  { to: '/admin/about', label: adminText.sections.about, end: false },
  { to: '/admin/story', label: adminText.sections.story, end: false },
] as const;

const linkClass = ({ isActive }: { isActive: boolean }) =>
  cn(
    'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
    isActive
      ? 'bg-accent text-foreground'
      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground',
  );

function SectionNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <nav className="flex flex-col gap-1 md:flex-row md:items-center">
      {sectionLinks.map(({ to, label, end }) => (
        <NavLink key={to} to={to} end={end} className={linkClass} onClick={onNavigate}>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}

export function AdminTopBar() {
  const { data: identity } = useGetIdentity<{ email?: string }>();
  const { mutate: logout, isPending } = useLogout();
  const scrolled = useScrolled(10);
  const isMobile = useIsMobileAdmin();

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 mx-auto flex h-14 w-full items-center justify-between gap-3 border-b border-border bg-background/95 px-4 backdrop-blur md:h-16 md:px-6',
        scrolled &&
          'top-3 max-w-4xl rounded-xl border shadow-lg md:top-4',
      )}
    >
      <a href="/admin" className="flex shrink-0 items-center gap-2 text-sm font-semibold">
        <img src="/favicon.ico" alt="" width={28} height={28} className="size-7 rounded-md" />
        {adminText.brandTitle}
      </a>

      {isMobile ? (
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon" type="button" aria-label={adminText.sectionsMenu}>
              <ListFilter size={16} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[min(20rem,85vw)]">
            <SheetHeader>
              <SheetTitle>{adminText.sectionsMenu}</SheetTitle>
            </SheetHeader>
            <SectionNav />
          </SheetContent>
        </Sheet>
      ) : (
        <SectionNav />
      )}

      <div className="flex flex-wrap items-center justify-end gap-2">
        <AdminDensitySwitch />
        {identity?.email ? (
          <span className="text-muted-foreground hidden max-w-[12rem] truncate text-sm sm:inline">
            {identity.email}
          </span>
        ) : null}
        <Button
          variant="outline"
          size="sm"
          type="button"
          disabled={isPending}
          onClick={() => logout()}
        >
          {adminText.signOut}
        </Button>
        <Button variant="secondary" size="sm" asChild>
          <a href="/">{adminText.backToSite}</a>
        </Button>
      </div>
    </header>
  );
}