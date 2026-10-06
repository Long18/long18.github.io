import { useLocation } from 'react-router';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { matchPlainPage } from '../plain/plain-page-list';
import { PlainScreen } from '../plain/plain-screen';
import { BootApp } from './boot-app';

export function SiteRoute() {
  const { pathname } = useLocation();
  if (matchPlainPage(pathname, loadSnapshot('en'))) {
    return <PlainScreen pathname={pathname} />;
  }
  return <BootApp />;
}
