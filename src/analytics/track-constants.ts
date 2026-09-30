export const MAX_QUEUE_SIZE = 50;
export const FLUSH_BATCH_SIZE = 20;
export const FLUSH_DELAY_MS = 1500;
export const PAGE_VIEW_DEDUP_MS = 750;
export const ATTRIBUTION_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;

export const STORAGE_KEYS = {
  visitorId: 'long18.analytics.visitor-id',
  sessionId: 'long18.analytics.session-id',
  sessionStartedAt: 'long18.analytics.session-started-at',
  landingPath: 'long18.analytics.landing-path',
  landingReferrer: 'long18.analytics.landing-referrer',
  entryLink: 'long18.analytics.entry-link',
  attribution: 'portfolio.attribution:v1',
} as const;

export const BLOCKED_PROPERTY_KEYS = new Set([
  'auth',
  'comment',
  'content',
  'email',
  'key',
  'message',
  'note',
  'password',
  'secret',
  'session',
  'token',
]);