export type TrackEventInput = {
  event_name: string;
  page_path?: string;
  occurred_at?: string;
  properties?: Record<string, unknown>;
};

export type QueuedEvent = TrackEventInput & {
  page_path: string;
  occurred_at: string;
  visitor_id: string;
  session_id: string;
  device_type: string;
  language: string | null;
  properties?: Record<string, unknown>;
};

export type TrackQueueDeps = {
  fetchFn: typeof fetch;
  sendBeacon: (url: string, data: Blob) => boolean;
  localStorage: Storage;
  sessionStorage: Storage;
  location: Location;
  navigator: Navigator;
  document: Document;
};