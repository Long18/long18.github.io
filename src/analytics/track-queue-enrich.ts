import { getAttributionEventProperties } from './attribution';
import { buildMetaFields } from './track-env';
import { sanitizeEventProperties } from './track-properties';
import type { TrackingSession } from './track-session';
import { sanitizeTrackingPath } from './track-url';
import type { QueuedEvent, TrackEventInput } from './track-queue-types';

export function buildQueuedEvent(
  input: TrackEventInput,
  session: TrackingSession,
  href: string,
  localStorage: Storage,
): QueuedEvent {
  const page_path = input.page_path ?? sanitizeTrackingPath(href);
  const properties = {
    ...buildMetaFields(),
    ...getAttributionEventProperties(localStorage),
    ...sanitizeEventProperties(input.properties),
  };
  return {
    event_name: input.event_name,
    page_path,
    occurred_at: input.occurred_at ?? new Date().toISOString(),
    visitor_id: session.visitorId,
    session_id: session.id,
    device_type: session.deviceType,
    language: session.locale,
    properties,
  };
}