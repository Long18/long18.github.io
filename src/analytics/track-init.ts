import { captureAttributionFromUrl } from './attribution';
import { consentAllows, subscribeConsent } from './consent-store';
import { attachTrackClicks } from './track-clicks';
import { registerConsentGate } from './track-consent-gate';
import { startTrackQueue } from './track-queue';

export function initAnalytics(): void {
  if (typeof window === 'undefined') return;

  registerConsentGate({
    experienceAllowed: () => consentAllows('experience'),
    marketingAllowed: () => consentAllows('marketing'),
    onConsentChange: subscribeConsent,
  });

  captureAttributionFromUrl({
    href: window.location.href,
    referrer: document.referrer,
    localStorage: window.localStorage,
  });

  startTrackQueue({
    fetchFn: window.fetch.bind(window),
    sendBeacon: (url, data) => navigator.sendBeacon(url, data),
    localStorage: window.localStorage,
    sessionStorage: window.sessionStorage,
    location: window.location,
    navigator: window.navigator,
    document,
  });

  attachTrackClicks();
}