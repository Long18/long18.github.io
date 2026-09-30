import { isClientTrackableEventName } from './events';
import {
  experienceConsentAllowed,
  onConsentChange,
} from './track-consent-gate';
import {
  FLUSH_BATCH_SIZE,
  FLUSH_DELAY_MS,
  MAX_QUEUE_SIZE,
  PAGE_VIEW_DEDUP_MS,
} from './track-constants';
import { logAnalyticsEvent } from './track-dev-log';
import { trackingEndpoint } from './track-env';
import { sendWithSplitRetry } from './track-flush';
import { buildQueuedEvent } from './track-queue-enrich';
import type { QueuedEvent, TrackEventInput, TrackQueueDeps } from './track-queue-types';
import {
  bootstrapTrackingSession,
  toSessionPayload,
  type TrackingSession,
} from './track-session';
import { sanitizeTrackingPath } from './track-url';

export type { TrackEventInput } from './track-queue-types';

let deps: TrackQueueDeps | null = null;
let session: TrackingSession | null = null;
const queue: QueuedEvent[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let flushing = false;
let initialized = false;
let lastPageView: { path: string; at: number } | null = null;

async function postBatch(batch: QueuedEvent[]): Promise<void> {
  const url = trackingEndpoint();
  if (!url || batch.length === 0) return;
  const res = await deps!.fetchFn(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ session: toSessionPayload(session!), events: batch }),
    keepalive: true,
  });
  if (!res.ok) throw new Error(`track ${res.status}`);
}

function scheduleFlush(): void {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = setTimeout(() => void flushQueue(), FLUSH_DELAY_MS);
}

async function flushQueue(beacon = false): Promise<void> {
  if (flushing || queue.length === 0) return;
  flushing = true;
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  while (queue.length > 0) {
    const batch = queue.splice(0, FLUSH_BATCH_SIZE);
    if (beacon) {
      const url = trackingEndpoint();
      if (url) {
        const blob = new Blob(
          [JSON.stringify({ session: toSessionPayload(session!), events: batch })],
          { type: 'application/json' },
        );
        deps!.sendBeacon(url, blob);
      }
      flushing = false;
      return;
    }
    await sendWithSplitRetry(batch, postBatch);
  }
  flushing = false;
}

export function queueTrackEvent(input: TrackEventInput): void {
  if (!session || !deps || !experienceConsentAllowed()) return;
  if (!isClientTrackableEventName(input.event_name) || !trackingEndpoint()) return;

  if (input.event_name === 'page_view') {
    const path = input.page_path ?? sanitizeTrackingPath(deps.location.href);
    const now = Date.now();
    if (
      lastPageView &&
      lastPageView.path === path &&
      now - lastPageView.at < PAGE_VIEW_DEDUP_MS
    ) {
      return;
    }
    lastPageView = { path, at: now };
  }

  const event = buildQueuedEvent(
    input,
    session,
    deps.location.href,
    deps.localStorage,
  );
  logAnalyticsEvent(input.event_name, event as Record<string, unknown>);
  queue.push(event);
  if (queue.length > MAX_QUEUE_SIZE) queue.splice(0, queue.length - MAX_QUEUE_SIZE);
  scheduleFlush();
  if (queue.length >= FLUSH_BATCH_SIZE) void flushQueue();
}

function bootSession(): void {
  if (!deps || session) return;
  session = bootstrapTrackingSession({
    localStorage: deps.localStorage,
    sessionStorage: deps.sessionStorage,
    href: deps.location.href,
    referrer: deps.document.referrer,
    locale: deps.navigator.language,
    userAgent: deps.navigator.userAgent,
  });
  deps.document.addEventListener('visibilitychange', () => {
    if (deps!.document.visibilityState === 'hidden') void flushQueue(true);
  });
  window.addEventListener('pagehide', () => void flushQueue(true));
  queueTrackEvent({
    event_name: 'session_started',
    properties: { landing_path: session.landingPath, referrer: session.landingReferrer },
  });
  queueTrackEvent({ event_name: 'page_view' });
}

export function startTrackQueue(runtimeDeps: TrackQueueDeps): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;
  deps = runtimeDeps;
  onConsentChange(() => {
    if (experienceConsentAllowed()) bootSession();
  });
  if (experienceConsentAllowed()) bootSession();
}

export function resetTrackQueueForTests(): void {
  queue.length = 0;
  session = null;
  initialized = false;
  flushing = false;
  lastPageView = null;
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = null;
  deps = null;
}

export function getQueueDepthForTests(): number {
  return queue.length;
}