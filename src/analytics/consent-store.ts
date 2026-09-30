export const CONSENT_STORAGE_KEY = 'portfolio.consent:v1';
export const CONSENT_SCHEMA = 1;

export type ConsentCategory = 'preferences' | 'experience' | 'marketing';

export const CONSENT_CATEGORIES: readonly ConsentCategory[] = [
  'preferences',
  'experience',
  'marketing',
] as const;

export type ConsentChoices = Record<ConsentCategory, boolean>;

export type ConsentState = ConsentChoices & {
  schema: number;
  timestamp: string;
};

/** Cleared when marketing consent is turned off (shared with the attribution client). */
export const MARKETING_ATTRIBUTION_KEYS = [
  'portfolio.attribution:v1',
] as const;

let revision = 0;
const listeners = new Set<() => void>();

function notify(): void {
  revision += 1;
  for (const listener of listeners) {
    listener();
  }
}

export function consentRevision(): number {
  return revision;
}

export function subscribeConsent(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function parseConsentState(raw: unknown): ConsentState | null {
  if (!isRecord(raw)) {
    return null;
  }
  if (raw.schema !== CONSENT_SCHEMA) {
    return null;
  }
  if (typeof raw.timestamp !== 'string') {
    return null;
  }
  const choices = {} as ConsentChoices;
  for (const key of CONSENT_CATEGORIES) {
    if (typeof raw[key] !== 'boolean') {
      return null;
    }
    choices[key] = raw[key];
  }
  return { schema: CONSENT_SCHEMA, timestamp: raw.timestamp, ...choices };
}

export function readConsent(): ConsentState | null {
  if (typeof localStorage === 'undefined') {
    return null;
  }
  try {
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    if (raw === null) {
      return null;
    }
    return parseConsentState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function hasStoredConsent(): boolean {
  return readConsent() !== null;
}

export function buildConsentState(
  choices: ConsentChoices,
  timestamp = new Date().toISOString(),
): ConsentState {
  return { schema: CONSENT_SCHEMA, timestamp, ...choices };
}

export function clearMarketingAttribution(): void {
  if (typeof localStorage === 'undefined') {
    return;
  }
  try {
    for (const key of MARKETING_ATTRIBUTION_KEYS) {
      localStorage.removeItem(key);
    }
  } catch {
    // storage may be unavailable
  }
}

export function writeConsent(choices: ConsentChoices): ConsentState | null {
  const previous = readConsent();
  const state = buildConsentState(choices);
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
    } catch {
      return null;
    }
  }
  if (!state.marketing || (previous && previous.marketing && !state.marketing)) {
    clearMarketingAttribution();
  }
  notify();
  return state;
}

export function consentAllows(category: ConsentCategory): boolean {
  const state = readConsent();
  return state?.[category] === true;
}

export function saveConsentAll(allowed: boolean): ConsentState | null {
  const choices = Object.fromEntries(
    CONSENT_CATEGORIES.map((key) => [key, allowed]),
  ) as ConsentChoices;
  return writeConsent(choices);
}