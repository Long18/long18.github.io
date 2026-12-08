/**
 * The one tracking entry for public code. Both tiers receive every call and each gates itself on consent:
 * journey tracking runs only with Experience accepted, anonymous telemetry only without it.
 */
import { anonymousTelemetry } from './anonymous-telemetry/manager'
import type { AllowedTrackingEvent } from './journey-tracking/allowed-events'
import { journeyTracking } from './journey-tracking/manager'
import type { TrackEventInput } from './journey-tracking/types'

export type TrackInput = Omit<TrackEventInput, 'event_name' | 'page_path'> & {
  event_name: AllowedTrackingEvent
  /** Defaults to the current path. */
  page_path?: string
}

const listeners = new Set<(event: TrackEventInput) => void>()

/** Hears every event, whatever the consent; for work that stays on this device (guest XP). */
export function onTrackEvent(listener: (event: TrackEventInput) => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function trackEvent(input: TrackInput): void {
  if (typeof window === 'undefined') return
  const event: TrackEventInput = { ...input, page_path: input.page_path ?? window.location.pathname }
  journeyTracking.trackEvent(event)
  anonymousTelemetry.trackEvent(event)
  for (const listener of listeners) listener(event)
}

export function trackPageView(path: string): void {
  journeyTracking.pageView(path)
  anonymousTelemetry.pageView(path)
}
