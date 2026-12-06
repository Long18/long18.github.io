import { useEffect } from 'react';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { PlainDocument } from './plain-document';
import { useProjectFlight } from './use-project-flight';
import { matchPlainPage } from './plain-page-list';
import { applyConsentEnforcementFromState } from '../analytics/consent-enforcement';
import { readConsentState } from '../analytics/consent-gate';
import { mountConsentClient } from '../panels/consent';
import { readStoredLocale } from '../i18n';
import '../styles/plain.css';

export function PlainScreen({ pathname }: { pathname: string }) {
  const storedLocale = readStoredLocale();
  const page = matchPlainPage(pathname, loadSnapshot(storedLocale));
  useProjectFlight();
  useEffect(() => {
    // Initialize consent enforcement and mount consent banner for plain mode
    applyConsentEnforcementFromState(readConsentState())
    const unmountConsent = mountConsentClient()
    return unmountConsent
  }, [])
  useEffect(() => {
    const backdrop = document.getElementById('fp-backdrop');
    if (backdrop) backdrop.hidden = true;
    document.documentElement.dataset.scene = 'light';
    return () => {
      if (backdrop) backdrop.hidden = false;
      // The static counter stays off; BootApp shows it again only while its own loading phase runs.
      const counter = document.getElementById('fp-backdrop__counter');
      if (counter) counter.hidden = true;
    };
  }, []);
  if (!page) return null;
  return <PlainDocument page={page} snapshot={loadSnapshot(page.locale)} search={window.location.search} />;
}
