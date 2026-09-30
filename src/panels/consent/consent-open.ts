export const CONSENT_OPEN_EVENT = 'portfolio:consent-open';

export function requestConsentOpen(): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(new CustomEvent(CONSENT_OPEN_EVENT));
}