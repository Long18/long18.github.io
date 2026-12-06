import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  readConsentState,
  writeConsentState,
  clearConsentState,
  subscribeConsent,
  isPreferencesConsentGiven,
  isExperienceConsentGiven,
  isMarketingConsentGiven,
  hasConsentChoice,
  resetConsentCacheForTests,
  CONSENT_STORAGE_KEY,
} from '../../src/analytics/consent-gate'

describe('consent-gate', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    resetConsentCacheForTests()
  })

  afterEach(() => {
    vi.useRealTimers()
    localStorage.clear()
    resetConsentCacheForTests()
  })

  describe('readConsentState / writeConsentState', () => {
    it('returns null when no choice made', () => {
      expect(readConsentState()).toBeNull()
      expect(hasConsentChoice()).toBe(false)
    })

    it('writes and reads consent state', () => {
      const state = writeConsentState({ preferences: true, experience: true, marketing: false })
      expect(state.preferences).toBe('accepted')
      expect(state.experience).toBe('accepted')
      expect(state.marketing).toBe('rejected')
      expect(state.schema).toBe(2)
      expect(state.timestamp).toBeDefined()

      const read = readConsentState()
      expect(read).toEqual(state)
      expect(hasConsentChoice()).toBe(true)
    })

    it('returns correct consent flags', () => {
      writeConsentState({ preferences: true, experience: false, marketing: true })

      expect(isPreferencesConsentGiven()).toBe(true)
      expect(isExperienceConsentGiven()).toBe(false)
      expect(isMarketingConsentGiven()).toBe(true)
    })

    it('persists to localStorage', () => {
      writeConsentState({ preferences: true, experience: true, marketing: true })
      const stored = localStorage.getItem(CONSENT_STORAGE_KEY)
      expect(stored).toBeDefined()
      const parsed = JSON.parse(stored!)
      expect(parsed.schema).toBe(2)
    })
  })

  describe('clearConsentState', () => {
    it('clears consent and returns null', () => {
      writeConsentState({ preferences: true, experience: true, marketing: true })
      expect(hasConsentChoice()).toBe(true)

      clearConsentState()
      expect(readConsentState()).toBeNull()
      expect(hasConsentChoice()).toBe(false)
      expect(localStorage.getItem(CONSENT_STORAGE_KEY)).toBeNull()
    })
  })

  describe('subscribeConsent', () => {
    it('notifies listeners on write', () => {
      const listener = vi.fn()
      const unsubscribe = subscribeConsent(listener)

      writeConsentState({ preferences: true, experience: true, marketing: true })
      expect(listener).toHaveBeenCalledTimes(1)

      unsubscribe()
      writeConsentState({ preferences: true, experience: false, marketing: false })
      expect(listener).toHaveBeenCalledTimes(1)
    })

    it('notifies on cross-tab storage event', () => {
      const listener = vi.fn()
      subscribeConsent(listener)

      writeConsentState({ preferences: true, experience: true, marketing: true })
      listener.mockClear()

      // Simulate cross-tab storage event
      window.dispatchEvent(new StorageEvent('storage', { key: CONSENT_STORAGE_KEY }))
      expect(listener).toHaveBeenCalledTimes(1)
    })
  })

  describe('GPC handling', () => {
    it('respects Global Privacy Control for experience and marketing', () => {
      vi.stubGlobal('navigator', { globalPrivacyControl: true })

      writeConsentState({ preferences: true, experience: true, marketing: true })

      expect(isPreferencesConsentGiven()).toBe(true)
      expect(isExperienceConsentGiven()).toBe(false)
      expect(isMarketingConsentGiven()).toBe(false)
    })
  })

  describe('migration from v1', () => {
    it('migrates v1 consent format', () => {
      const v1State = { analytics: 'accepted', timestamp: '2024-01-01T00:00:00.000Z' }
      localStorage.setItem('portfolio.consent:v0', JSON.stringify(v1State))
      resetConsentCacheForTests()

      const state = readConsentState()
      expect(state).not.toBeNull()
      expect(state!.schema).toBe(2)
      expect(state!.preferences).toBe('accepted')
      expect(state!.experience).toBe('accepted')
      expect(state!.marketing).toBe('accepted')

      // v1 key should be removed after migration
      expect(localStorage.getItem('portfolio.consent:v0')).toBeNull()
    })
  })
})