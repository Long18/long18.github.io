import { isExperienceConsentGiven } from '../consent-gate'
import { sendTrackingEventsWithSplitRetry, type SendResult } from './flush'
import type { TrackingRequestPayload } from './types'
import { FLUSH_BATCH } from './constants'

export class JourneyTrackingFlush {
  private isFlushing = false
  private flushTimer: number | null = null
  private queue: import('./types').TrackEventInput[] = []
  private session: import('./types').TrackingSessionPayload | null = null
  private accessToken: string | null = null

  setQueue(queue: import('./types').TrackEventInput[]) {
    this.queue = queue
  }

  getQueue(): import('./types').TrackEventInput[] {
    return this.queue
  }

  setSession(session: import('./types').TrackingSessionPayload | null) {
    this.session = session
  }

  getSession(): import('./types').TrackingSessionPayload | null {
    return this.session
  }

  setAccessToken(token: string | null) {
    this.accessToken = token
  }

  getAccessToken(): string | null {
    return this.accessToken
  }

  setFlushTimer(timer: number | null) {
    this.flushTimer = timer
  }

  getFlushTimer(): number | null {
    return this.flushTimer
  }

  setIsFlushing(value: boolean) {
    this.isFlushing = value
  }

  getIsFlushing(): boolean {
    return this.isFlushing
  }

  async flush(options: { preferBeacon: boolean }) {
    if (this.isFlushing || !this.session || this.queue.length === 0 || !isExperienceConsentGiven()) {
      return
    }

    if (this.flushTimer !== null) {
      window.clearTimeout(this.flushTimer)
      this.flushTimer = null
    }

    this.isFlushing = true
    const events = this.queue.splice(0, FLUSH_BATCH)
    const payload: TrackingRequestPayload = {
      session: this.session,
      events,
      access_token: this.accessToken,
      attribution: { first_touch: null, last_touch: null },
    }

    try {
      if (options.preferBeacon && this.tryBeacon(payload)) return

      const { dropped } = await sendTrackingEventsWithSplitRetry(events, (batch) =>
        this.sendFetch({ ...payload, events: batch }),
      )
      if (dropped.length > 0 && import.meta.env.DEV) {
        console.warn('[JourneyTracking] Dropped events', dropped.map((event: { event_name: string }) => event.event_name))
      }
    } catch (error) {
      if (import.meta.env.DEV) console.warn('[JourneyTracking] Flush failed', error)
    } finally {
      this.isFlushing = false
    }
  }

  private tryBeacon(payload: TrackingRequestPayload): boolean {
    if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return false
    const endpoint = this.endpoint()
    const blob = new Blob([JSON.stringify(payload)], { type: 'application/json' })
    return navigator.sendBeacon(endpoint, blob)
  }

  private async sendFetch(payload: TrackingRequestPayload): Promise<SendResult> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (import.meta.env.VITE_SUPABASE_ANON_KEY) {
      headers.apikey = import.meta.env.VITE_SUPABASE_ANON_KEY
    }
    if (this.accessToken) headers.Authorization = `Bearer ${this.accessToken}`

    const response = await fetch(this.endpoint(), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      keepalive: true,
    })
    if (!response.ok) throw new Error(`Journey tracking flush failed: ${response.status}`)
    return { dropped: [] }
  }

  private endpoint() {
    const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
    if (!base) throw new Error('Missing VITE_SUPABASE_URL')
    return `${base}/functions/v1/track-client-event`
  }
}