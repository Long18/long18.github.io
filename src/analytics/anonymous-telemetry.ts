/**
 * First-party product telemetry when experience/marketing consent is off.
 * - Same Supabase track-client-event pipeline (admin journey views).
 * - No UTM/attribution, no third-party scripts, no persistent ad identifiers.
 * - Logged-in users are linked server-side via JWT; client only sends subject_key hash.
 */
import { isExperienceConsentGiven } from './consent-gate'
import { currentBuildInfo } from '../lib/build-info'
import { isAllowedTrackingEventName } from './journey-tracking/allowed-events'
import { sendTrackingEventsWithSplitRetry, type SendResult } from './journey-tracking/flush'
import type { TrackEventInput, TrackingRequestPayload, TrackingSessionPayload } from './journey-tracking/types'
import { sanitizeTrackingPath, sanitizeTrackingReferrer } from './journey-tracking/url'
import { pseudonymousSubjectKey } from './pseudonym'
import { supabaseClient } from '../admin/supabase-client'

const SESSION_STORAGE_KEY = 'portfolio.anon.telemetry.session'
const MAX_QUEUE = 40
const FLUSH_BATCH = 15
const FLUSH_DELAY_MS = 2000
const PAGE_DEDUP_MS = 750

const BLOCKED_PROPERTY_KEYS = new Set([
  'access_token',
  'refresh_token',
  'password',
  'email',
  'comment',
  'comment_text',
  'note',
  'message',
  'content',
  'description',
  'token',
])

function sessionId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return `anon-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function deviceType(userAgent?: string | null): string | null {
  if (!userAgent) return null
  const ua = userAgent.toLowerCase()
  if (/ipad|tablet/.test(ua)) return 'tablet'
  if (/mobile|iphone|android/.test(ua)) return 'mobile'
  return 'desktop'
}

class AnonymousTelemetryManager {
  private active = false
  private queue: TrackEventInput[] = []
  private session: TrackingSessionPayload | null = null
  private flushTimer: number | null = null
  private isFlushing = false
  private accessToken: string | null = null
  private currentUserId: string | null = null
  private subjectKey: string | null = null
  private lastPageView: { path: string; at: number } | null = null

  init() {
    if (this.active || typeof window === 'undefined' || isExperienceConsentGiven()) return

    const startedAt = new Date().toISOString()
    const landingPath = sanitizeTrackingPath(window.location.href, window.location.origin)
    const landingReferrer = sanitizeTrackingReferrer(document.referrer)
    const entryLink = landingPath
    const id = sessionId()

    this.session = {
      id,
      anonymous_id: id,
      started_at: startedAt,
      landing_path: landingPath,
      landing_referrer: landingReferrer,
      entry_link: entryLink,
      locale: navigator.language ?? null,
      device_type: deviceType(navigator.userAgent),
    }

    try {
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, id)
    } catch {
      // sessionStorage may be unavailable
    }

    this.active = true

    if (supabaseClient) {
      supabaseClient.auth.getSession().then(({ data }: { data: { session: { access_token: string | null; user: { id: string } | null } | null } }) => {
        this.accessToken = data.session?.access_token ?? null
        if (data.session?.user?.id) void this.identify(data.session.user.id)
      }).catch(() => {})

      supabaseClient.auth.onAuthStateChange((_event: string, session: { access_token: string | null; user: { id: string } | null } | null) => {
        this.accessToken = session?.access_token ?? null
        if (session?.user?.id) void this.identify(session.user.id)
        else this.clearUser()
      })
    }

    document.addEventListener('visibilitychange', this.handleVisibility)
    window.addEventListener('pagehide', this.handlePageHide)

    this.trackEvent({
      event_name: 'session_started',
      event_category: 'session',
      page_path: landingPath,
      flow_name: 'session',
      step_name: 'start',
      properties: { privacy_tier: 'pseudonymous' },
    })
  }

  stop() {
    if (!this.active && this.queue.length === 0) return
    void this.flush({ preferBeacon: true })
    this.active = false
    this.queue = []
    this.session = null
    this.currentUserId = null
    this.subjectKey = null
    this.lastPageView = null

    if (typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibility)
      window.removeEventListener('pagehide', this.handlePageHide)
      if (this.flushTimer !== null) {
        window.clearTimeout(this.flushTimer)
        this.flushTimer = null
      }
      try {
        window.sessionStorage.removeItem(SESSION_STORAGE_KEY)
      } catch {
        // ignore
      }
    }
  }

  async identify(userId: string) {
    if (!this.active || isExperienceConsentGiven()) return
    this.currentUserId = userId
    this.subjectKey = await pseudonymousSubjectKey(userId)
    void this.flush({ preferBeacon: false })
  }

  clearUser() {
    this.currentUserId = null
    this.subjectKey = null
    this.accessToken = null
  }

  pageView(path: string, title?: string) {
    if (!this.active || isExperienceConsentGiven()) return

    const normalizedPath = sanitizeTrackingPath(path, window.location.origin)
    const now = Date.now()
    if (
      this.lastPageView &&
      this.lastPageView.path === normalizedPath &&
      now - this.lastPageView.at < PAGE_DEDUP_MS
    ) {
      return
    }

    this.trackEvent({
      event_name: 'page_view',
      event_category: 'navigation',
      page_path: normalizedPath,
      properties: {
        page_title: title,
        privacy_tier: 'pseudonymous',
      },
    })
    this.lastPageView = { path: normalizedPath, at: now }
  }

  trackEvent(input: TrackEventInput) {
    if (!isAllowedTrackingEventName(input.event_name)) {
      if (import.meta.env.DEV) {
        console.warn(`[AnonymousTelemetry] Event not allowlisted: ${input.event_name}`)
      }
      return
    }

    if (isExperienceConsentGiven()) return

    if (!this.active) this.init()
    if (!this.active || !this.session) return

    const pagePath = sanitizeTrackingPath(input.page_path, window.location.origin)
    const event: TrackEventInput = {
      ...input,
      page_path: pagePath,
      properties: this.sanitizeProperties({
        privacy_tier: 'pseudonymous',
        ...(input.properties ?? {}),
        subject_key: this.subjectKey ?? undefined,
        user_state: this.currentUserId ? 'authenticated' : 'anonymous',
        app_version: currentBuildInfo.version,
        app_channel: currentBuildInfo.channel,
        commit_sha: currentBuildInfo.commitSha ?? undefined,
      }),
      occurred_at: input.occurred_at ?? new Date().toISOString(),
    }

    this.queue.push(event)
    if (this.queue.length > MAX_QUEUE) this.queue = this.queue.slice(-MAX_QUEUE)

    if (this.queue.length >= FLUSH_BATCH) {
      void this.flush({ preferBeacon: false })
      return
    }

    if (this.flushTimer !== null) window.clearTimeout(this.flushTimer)
    this.flushTimer = window.setTimeout(() => {
      void this.flush({ preferBeacon: false })
    }, FLUSH_DELAY_MS)
  }

  private sanitizeProperties(input?: Record<string, unknown>): Record<string, unknown> | undefined {
    if (!input) return undefined
    const out: Record<string, unknown> = {}
    for (const [key, value] of Object.entries(input)) {
      if (!key || BLOCKED_PROPERTY_KEYS.has(key) || value === null || value === undefined) continue
      if (typeof value === 'string') out[key] = value.slice(0, 255)
      else if (typeof value === 'number' || typeof value === 'boolean') out[key] = value
    }
    return Object.keys(out).length > 0 ? out : undefined
  }

  async flush(options: { preferBeacon: boolean }) {
    if (this.isFlushing || !this.session || this.queue.length === 0 || isExperienceConsentGiven()) {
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
        console.warn('[AnonymousTelemetry] Dropped events', dropped.map((event: { event_name: string }) => event.event_name))
      }
    } catch (error) {
      if (import.meta.env.DEV) console.warn('[AnonymousTelemetry] Flush failed', error)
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
    if (!response.ok) throw new Error(`Anonymous telemetry flush failed: ${response.status}`)
    return { dropped: [] }
  }

  private endpoint() {
    const base = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.replace(/\/$/, '')
    if (!base) throw new Error('Missing VITE_SUPABASE_URL')
    return `${base}/functions/v1/track-client-event`
  }

  private handleVisibility = () => {
    if (document.visibilityState === 'hidden') void this.flush({ preferBeacon: true })
  }

  private handlePageHide = () => {
    void this.flush({ preferBeacon: true })
  }
}

export const anonymousTelemetry = new AnonymousTelemetryManager()