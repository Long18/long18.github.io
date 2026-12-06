/**
 * Full journey tracking when experience consent is given.
 * - Persistent anonymous_id (localStorage) + session_id (sessionStorage)
 * - Sends to Supabase Edge Function `track-client-event`
 * - Respects allowlist, rate limits, and consent gates.
 */
import { isExperienceConsentGiven } from '../consent-gate'
import { currentBuildInfo } from '../../lib/build-info'
import { isAllowedTrackingEventName } from './allowed-events'
import { sanitizeTrackingPath, sanitizeTrackingReferrer } from './url'
import { pseudonymousSubjectKey } from '../pseudonym'
import { getAnonymousId, setAnonymousId, setSessionId } from './session'
import { supabaseClient } from '../../admin/supabase-client'
import { MAX_QUEUE, FLUSH_BATCH, FLUSH_DELAY_MS, PAGE_DEDUP_MS, BLOCKED_PROPERTY_KEYS } from './constants'
import { sessionId, deviceType } from './utils'
import { JourneyTrackingFlush } from './flush-manager'
import type { TrackEventInput } from './types'

class JourneyTrackingManager {
  private active = false
  private flush = new JourneyTrackingFlush()
  private currentUserId: string | null = null
  private subjectKey: string | null = null
  private lastPageView: { path: string; at: number } | null = null

  init() {
    if (this.active || typeof window === 'undefined' || !isExperienceConsentGiven()) return

    const startedAt = new Date().toISOString()
    const landingPath = sanitizeTrackingPath(window.location.href, window.location.origin)
    const landingReferrer = sanitizeTrackingReferrer(document.referrer)
    const entryLink = landingPath

    // Reuse or create anonymous_id
    const anonymousId = getAnonymousId(window.localStorage) ?? crypto.randomUUID()
    setAnonymousId(window.localStorage, anonymousId)

    // New session_id per visit
    const id = sessionId()
    setSessionId(window.sessionStorage, id)

    this.flush.setSession({
      id,
      anonymous_id: anonymousId,
      started_at: startedAt,
      landing_path: landingPath,
      landing_referrer: landingReferrer,
      entry_link: entryLink,
      locale: navigator.language ?? null,
      device_type: deviceType(navigator.userAgent),
    })

    this.active = true

    if (supabaseClient) {
      supabaseClient.auth.getSession().then(({ data }: { data: { session: { access_token: string | null; user: { id: string } | null } | null } }) => {
        this.flush.setAccessToken(data.session?.access_token ?? null)
        if (data.session?.user?.id) void this.identify(data.session.user.id)
      }).catch(() => {})

      supabaseClient.auth.onAuthStateChange((_event: string, session: { access_token: string | null; user: { id: string } | null } | null) => {
        this.flush.setAccessToken(session?.access_token ?? null)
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
    })
  }

  stop() {
    if (!this.active && this.flush.getQueue().length === 0) return
    void this.flush.flush({ preferBeacon: true })
    this.active = false
    this.currentUserId = null
    this.subjectKey = null
    this.lastPageView = null
    this.flush.setQueue([])
    this.flush.setSession(null)

    if (typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', this.handleVisibility)
      window.removeEventListener('pagehide', this.handlePageHide)
      const timer = this.flush.getFlushTimer()
      if (timer !== null && timer !== undefined) {
        window.clearTimeout(timer)
        this.flush.setFlushTimer(null)
      }
    }
  }

  async identify(userId: string) {
    if (!this.active || !isExperienceConsentGiven()) return
    this.currentUserId = userId
    this.subjectKey = await pseudonymousSubjectKey(userId)
    void this.flush.flush({ preferBeacon: false })
  }

  clearUser() {
    this.currentUserId = null
    this.subjectKey = null
    this.flush.setAccessToken(null)
  }

  pageView(path: string, title?: string) {
    if (!this.active || !isExperienceConsentGiven()) return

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
      },
    })
    this.lastPageView = { path: normalizedPath, at: now }
  }

  trackEvent(input: TrackEventInput) {
    if (!isAllowedTrackingEventName(input.event_name)) {
      if (import.meta.env.DEV) {
        console.warn(`[JourneyTracking] Event not allowlisted: ${input.event_name}`)
      }
      return
    }

    if (!isExperienceConsentGiven()) return

    if (!this.active) this.init()
    if (!this.active || !this.flush.getSession()) return

    const pagePath = sanitizeTrackingPath(input.page_path, window.location.origin)
    const event: TrackEventInput = {
      ...input,
      page_path: pagePath,
      properties: this.sanitizeProperties({
        ...(input.properties ?? {}),
        subject_key: this.subjectKey ?? undefined,
        user_state: this.currentUserId ? 'authenticated' : 'anonymous',
        app_version: currentBuildInfo.version,
        app_channel: currentBuildInfo.channel,
        commit_sha: currentBuildInfo.commitSha ?? undefined,
      }),
      occurred_at: input.occurred_at ?? new Date().toISOString(),
    }

    const queue = this.flush.getQueue()
    queue.push(event)
    if (queue.length > MAX_QUEUE) this.flush.setQueue(queue.slice(-MAX_QUEUE))

    if (queue.length >= FLUSH_BATCH) {
      void this.flush.flush({ preferBeacon: false })
      return
    }

    if (this.flush.getFlushTimer() !== null) window.clearTimeout(this.flush.getFlushTimer()!)
    this.flush.setFlushTimer(window.setTimeout(() => {
      void this.flush.flush({ preferBeacon: false })
    }, FLUSH_DELAY_MS) as unknown as number)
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

  private handleVisibility = () => {
    if (document.visibilityState === 'hidden') void this.flush.flush({ preferBeacon: true })
  }

  private handlePageHide = () => {
    void this.flush.flush({ preferBeacon: true })
  }
}
export const journeyTracking = new JourneyTrackingManager()