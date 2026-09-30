import { queueTrackEvent, type TrackEventInput } from './track-queue';

export type { TrackEventInput };

export function trackEvent(input: TrackEventInput): void {
  queueTrackEvent(input);
}