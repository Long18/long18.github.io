import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';

import { WobbleFilter } from '../components/ink/wobble-filter';
import { SiteRoute } from './site-route';

const AdminApp = lazy(() => import('../admin/admin-app'));

export function AppRoutes() {
  return (
    <BrowserRouter>
      <WobbleFilter />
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
