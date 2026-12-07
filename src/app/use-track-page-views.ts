import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

import { trackPageView } from '../analytics/track';

/** One page_view per path: on load and after each router navigation. Hash changes are not page views. */
export function useTrackPageViews(): void {
  const { pathname } = useLocation();
  // A ref survives StrictMode's effect replay, so the same path is never sent twice in a row.
  const last = useRef<string | null>(null);
  useEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    trackPageView(pathname);
  }, [pathname]);
}
