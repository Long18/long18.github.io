export type ConsentGateSource = {
  experienceAllowed: () => boolean;
  marketingAllowed: () => boolean;
  onConsentChange: (listener: () => void) => () => void;
};

let source: ConsentGateSource = {
  experienceAllowed: () => false,
  marketingAllowed: () => false,
  onConsentChange: () => () => {},
};

export function registerConsentGate(next: ConsentGateSource): void {
  source = next;
}

export function experienceConsentAllowed(): boolean {
  return source.experienceAllowed();
}

export function marketingConsentAllowed(): boolean {
  return source.marketingAllowed();
}

export function onConsentChange(listener: () => void): () => void {
  return source.onConsentChange(listener);
}