import { Outlet } from 'react-router';

import { cn } from '../lib/utils';

import { AdminTopBar } from './admin-top-bar';
import { useAdminDensity } from './hooks/use-admin-density';

export function AdminLayout() {
  const { density } = useAdminDensity();

  return (
    <div
      className={cn('admin-root min-h-screen bg-background text-foreground')}
      data-admin-density={density}
    >
      <AdminTopBar />
      <main className="mx-auto w-full max-w-[105rem] px-4 pb-12 pt-[calc(3.5rem+1.5rem)] md:px-6 md:pt-[calc(4rem+1.5rem)]">
        <Outlet />
      </main>
    </div>
  );
}