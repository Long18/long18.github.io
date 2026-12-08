import { useEffect } from 'react';
import { useLocation } from 'react-router';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { matchPlainPage } from '../plain/plain-page-list';
import { PlainScreen } from '../plain/plain-screen';
import { attachClickTracking } from './attach-click-tracking';
import { attachErrorTracking } from './attach-error-tracking';
import { attachExitTracking } from './attach-exit-tracking';
import { BootApp } from './boot-app';
import { useTrackPageViews } from './use-track-page-views';

export function SiteRoute() {
  const { pathname } = useLocation();
  // Runs after the child screens' effects, so consent enforcement has started a tracker first.
  useTrackPageViews();
  useEffect(() => {
    const detachClicks = attachClickTracking(document);
    const detachErrors = attachErrorTracking(window);
    const detachExit = attachExitTracking(window);
    return () => {
      detachClicks();
      detachErrors();
      detachExit();
    };
  }, []);
  if (matchPlainPage(pathname, loadSnapshot('en'))) {
    return <PlainScreen pathname={pathname} />;
  }
  return <BootApp />;
}
