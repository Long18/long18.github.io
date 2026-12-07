import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router';

import { WobbleFilter } from '../components/ink/wobble-filter';
import '../styles/page-transitions.css';
import { applyCrossDocumentVTFallback, installPageSwap } from './page-swap';
import { SiteRoute } from './site-route';

const AdminApp = lazy(() => import('../admin/admin-app'));

export function AppRoutes() {
  useEffect(() => {
    applyCrossDocumentVTFallback();
    installPageSwap();
  }, []);
  return (
    <BrowserRouter>
      <WobbleFilter />
      <Routes>
        <Route path="/admin" element={<AdminApp />} />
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
