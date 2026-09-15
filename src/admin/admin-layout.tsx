import { Outlet } from 'react-router';

import { AdminTopBar } from './admin-top-bar';

export function AdminLayout() {
  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      <AdminTopBar />
      <main className="mx-auto max-w-7xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}