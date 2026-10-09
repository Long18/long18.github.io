import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';

import { InkDuotoneFilter } from '../components/ink/ink-duotone-filter';
import { WobbleFilter } from '../components/ink/wobble-filter';
import { SiteRoute } from './site-route';

const AdminApp = lazy(() => import('../admin/admin-app'));

export function AppRoutes() {
  return (
    <BrowserRouter>
      <WobbleFilter />
      <InkDuotoneFilter />
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={null}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="/*" element={<SiteRoute />} />
      </Routes>
    </BrowserRouter>
  );
}
