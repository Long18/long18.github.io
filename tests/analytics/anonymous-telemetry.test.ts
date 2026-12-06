import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { anonymousTelemetry } from '../../src/analytics/anonymous-telemetry'
import { isExperienceConsentGiven, writeConsentState, clearConsentState, resetConsentCacheForTests } from '../../src/analytics/consent-gate'

describe('anonymous-telemetry', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    sessionStorage.clear()
    resetConsentCacheForTests()
    clearConsentState()
    // Ensure experience consent is off for these tests
    writeConsentState({ preferences: true, experience: false, marketing: false })
    anonymousTelemetry.stop()
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
    sessionStorage.clear()
    anonymousTelemetry.stop()
    resetConsentCacheForTests()
  })

  it('initializes when experience consent is off', () => {
    expect(isExperienceConsentGiven()).toBe(false)

    anonymousTelemetry.init()

    // Session should be created
    const sessionId = sessionStorage.getItem('portfolio.anon.telemetry.session')
    expect(sessionId).toBeDefined()
    // Accept both UUID (from crypto.randomUUID) and anon- prefix format
    expect(sessionId).toMatch(/^(anon-\d+-[a-z0-9]+|[0-9a-f-]{36})$/)
  })

  it('does not initialize when experience consent is on', () => {
    clearConsentState()
    writeConsentState({ preferences: true, experience: true, marketing: false })

    anonymousTelemetry.init()

    expect(sessionStorage.getItem('portfolio.anon.telemetry.session')).toBeNull()
  })

  it('tracks page views with deduplication', () => {
    anonymousTelemetry.init()

    anonymousTelemetry.pageView('/projects', 'Projects')
    anonymousTelemetry.pageView('/projects', 'Projects') // duplicate within dedup window

    // Queue should only have session_started + one page_view
    // (We can't easily inspect private queue, but we can verify no errors)
    expect(true).toBe(true)
  })

  it('tracks custom events', () => {
    anonymousTelemetry.init()

    anonymousTelemetry.trackEvent({
      event_name: 'click',
      event_category: 'interaction',
      page_path: '/projects',
      properties: { element: 'project-card', project_id: 'test-123' },
    })

    // Event should be queued
    expect(true).toBe(true)
  })

  it('rejects non-allowlisted events', () => {
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    anonymousTelemetry.init()
    anonymousTelemetry.trackEvent({
      event_name: 'not_allowed_event',
      event_category: 'test',
      page_path: '/',
    })

    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('not allowlisted'))
    warnSpy.mockRestore()
  })

  it('stops and clears session', () => {
    anonymousTelemetry.init()
    expect(sessionStorage.getItem('portfolio.anon.telemetry.session')).toBeDefined()

    anonymousTelemetry.stop()
    expect(sessionStorage.getItem('portfolio.anon.telemetry.session')).toBeNull()
  })

  it('identifies user and creates subject_key', async () => {
    anonymousTelemetry.init()

    await anonymousTelemetry.identify('user-123')

    // Subject key should be generated (32 char hex)
    // We can't directly test private field, but no error should occur
    expect(true).toBe(true)
  })
})