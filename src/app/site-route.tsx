import { useEffect } from 'react';
import { useLocation } from 'react-router';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { matchPlainPage } from '../plain/plain-page-list';
import { PlainScreen } from '../plain/plain-screen';
import { attachClickTracking } from './attach-click-tracking';
import { attachErrorTracking } from './attach-error-tracking';
import { attachExitTracking } from './attach-exit-tracking';
import { attachVisitorSession } from '../visitor/attach-visitor-session';
import { loadVisitorAuth } from '../visitor/visitor-auth-api';
import { attachGuestXp } from './attach-guest-xp';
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
    // Rule keys, XP and caps are the same in both locales; only the labels differ.
    const detachXp = attachGuestXp(loadSnapshot('en').progression);
    const detachVisitor = attachVisitorSession(loadVisitorAuth);
    return () => {
      detachClicks();
      detachErrors();
      detachExit();
      detachXp();
      detachVisitor();
    };
  }, []);
  if (matchPlainPage(pathname, loadSnapshot('en'))) {
    return <PlainScreen pathname={pathname} />;
  }
  return <BootApp />;
}
