const STORAGE_KEY = 'portfolio.plainOffer';

const DISMISSED = 'dismissed';

export function readPlainOfferDismissed(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === DISMISSED;
  } catch {
    return false;
  }
}

export function writePlainOfferDismissed(): void {
  try {
    localStorage.setItem(STORAGE_KEY, DISMISSED);
  } catch {
    // localStorage may be unavailable or full
  }
}