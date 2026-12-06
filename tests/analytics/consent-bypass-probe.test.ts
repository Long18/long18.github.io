import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import {
  detectConsentBypass,
  findHardcodedTrackers,
  isNecessaryCookie,
  isTrackerSignal,
  clearRejectedTrackerCookies,
  trackerCookieNamesToClear,
  FIRST_PARTY_TRACKER_KEYS,
} from '../../src/analytics/consent-bypass-probe'

describe('consent-bypass-probe', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    if (typeof document !== 'undefined') {
      document.cookie = ''
    }
  })

  describe('isNecessaryCookie', () => {
    it('allows auth cookies', () => {
      expect(isNecessaryCookie('sb-access-token')).toBe(true)
      expect(isNecessaryCookie('sb-refresh-token')).toBe(true)
    })

    it('allows consent cookie', () => {
      expect(isNecessaryCookie('portfolio.consent:v1')).toBe(true)
    })

    it('allows locale and theme cookies', () => {
      expect(isNecessaryCookie('i18nextLng')).toBe(true)
      expect(isNecessaryCookie('refine-ui-theme-variant')).toBe(true)
      expect(isNecessaryCookie('portfolio:local-settings:v1')).toBe(true)
    })

    it('rejects tracker cookies', () => {
      expect(isNecessaryCookie('_ga')).toBe(false)
      expect(isNecessaryCookie('_fbp')).toBe(false)
    })
  })

  describe('isTrackerSignal', () => {
    it('detects first-party tracker keys', () => {
      for (const key of FIRST_PARTY_TRACKER_KEYS) {
        expect(isTrackerSignal(key)).toBe(true)
        expect(isTrackerSignal(`${key}=value`)).toBe(true)
      }
    })

    it('detects tracker cookie patterns', () => {
      expect(isTrackerSignal('_ga=GA1.2.123')).toBe(true)
      expect(isTrackerSignal('_fbp=fb.1.123')).toBe(true)
      expect(isTrackerSignal('_gcl_au=1.1')).toBe(true)
    })

    it('detects tracker hosts in URLs', () => {
      expect(isTrackerSignal('https://google-analytics.com/collect')).toBe(true)
      expect(isTrackerSignal('https://www.googletagmanager.com/gtm.js')).toBe(true)
      expect(isTrackerSignal('https://connect.facebook.net/en_US/fbevents.js')).toBe(true)
    })

    it('ignores necessary cookies', () => {
      expect(isTrackerSignal('i18nextLng=en')).toBe(false)
      expect(isTrackerSignal('portfolio.consent:v1=...')).toBe(false)
    })
  })

  describe('detectConsentBypass', () => {
    it('flags implicit consent before choice', () => {
      const signals = [
        { phase: 'before_choice' as const, kind: 'cookie' as const, name: '_ga=GA1.2.123', value: 'GA1.2.123' },
      ]
      const findings = detectConsentBypass(signals)
      expect(findings).toContainEqual(
        expect.objectContaining({ method: 'implicit_consent', signal: '_ga=GA1.2.123' })
      )
    })

    it('flags ignored choice after reject', () => {
      const signals = [
        { phase: 'after_reject' as const, kind: 'cookie' as const, name: '_fbp=fb.1.123', value: 'fb.1.123' },
      ]
      const findings = detectConsentBypass(signals)
      expect(findings).toContainEqual(
        expect.objectContaining({ method: 'ignored_choice', signal: '_fbp=fb.1.123' })
      )
    })

    it('flags GPC ignored', () => {
      const signals = [
        { phase: 'before_choice' as const, kind: 'cookie' as const, name: '_ga=GA1.2.123', value: 'GA1.2.123' },
      ]
      const findings = detectConsentBypass(signals, { globalPrivacyControl: true })
      expect(findings).toContainEqual(
        expect.objectContaining({ method: 'gpc_ignored', signal: '_ga=GA1.2.123' })
      )
    })

    it('flags cookie respawn with same value', () => {
      const signals = [
        { phase: 'before_choice' as const, kind: 'cookie' as const, name: '_ga=GA1.2.123', value: 'GA1.2.123' },
        { phase: 'after_clear' as const, kind: 'cookie' as const, name: '_ga=GA1.2.123', value: 'GA1.2.123' },
      ]
      const findings = detectConsentBypass(signals)
      expect(findings).toContainEqual(
        expect.objectContaining({
          method: 'cookie_respawn',
          signal: '_ga=GA1.2.123',
        })
      )
      expect(findings.find((f) => f.method === 'cookie_respawn')?.detail).toContain('same value')
    })

    it('flags cookie respawn with different value', () => {
      const signals = [
        { phase: 'before_choice' as const, kind: 'cookie' as const, name: '_ga=GA1.2.123', value: 'GA1.2.123' },
        { phase: 'after_clear' as const, kind: 'cookie' as const, name: '_ga=GA1.2.456', value: 'GA1.2.456' },
      ]
      const findings = detectConsentBypass(signals)
      expect(findings).toContainEqual(
        expect.objectContaining({
          method: 'cookie_respawn',
          signal: '_ga=GA1.2.456',
        })
      )
      expect(findings.find((f) => f.method === 'cookie_respawn')?.detail).toContain('recreated after deletion')
    })

    it('ignores necessary cookies in all phases', () => {
      const signals = [
        { phase: 'before_choice' as const, kind: 'cookie' as const, name: 'i18nextLng=en', value: 'en' },
        { phase: 'after_reject' as const, kind: 'cookie' as const, name: 'portfolio.consent:v1=...', value: '...' },
      ]
      const findings = detectConsentBypass(signals)
      expect(findings).toHaveLength(0)
    })
  })

  describe('findHardcodedTrackers', () => {
    it('flags tracker hosts in non-gated files', () => {
      const files = [
        { path: 'src/components/Analytics.tsx', source: 'import { initGA } from "google-analytics.com"' },
      ]
      const findings = findHardcodedTrackers(files)
      expect(findings).toContainEqual(
        expect.objectContaining({
          method: 'hardcoded_tracker',
          signal: 'google-analytics.com',
        })
      )
    })

    it('skips files with consent gate markers', () => {
      const files = [
        {
          path: 'src/components/Analytics.tsx',
          source: `import { isExperienceConsentGiven } from '@/analytics/consent-gate'\nimport { initGA } from "google-analytics.com"`,
        },
      ]
      const findings = findHardcodedTrackers(files)
      expect(findings).toHaveLength(0)
    })

    it('skips the probe file itself', () => {
      const files = [
        { path: 'src/analytics/consent-bypass-probe.ts', source: 'export const TRACKER_HOSTS = ["google-analytics.com"]' },
      ]
      const findings = findHardcodedTrackers(files)
      expect(findings).toHaveLength(0)
    })
  })

  describe('trackerCookieNamesToClear', () => {
    it('returns experience cookies when experience consent is false', () => {
      const cookieHeader = '_ga=GA1.2.123; _gid=GA1.2.456; _fbp=fb.1.123; i18nextLng=en'
      const names = trackerCookieNamesToClear(cookieHeader, { experience: false, marketing: true })
      expect(names).toContain('_ga')
      expect(names).toContain('_gid')
      expect(names).not.toContain('_fbp')
      expect(names).not.toContain('i18nextLng')
    })

    it('returns marketing cookies when marketing consent is false', () => {
      const cookieHeader = '_ga=GA1.2.123; _fbp=fb.1.123; _gcl_au=1.1; i18nextLng=en'
      const names = trackerCookieNamesToClear(cookieHeader, { experience: true, marketing: false })
      expect(names).toContain('_fbp')
      expect(names).toContain('_gcl_au')
      expect(names).not.toContain('_ga')
      expect(names).not.toContain('i18nextLng')
    })

    it('returns empty when both consents are true', () => {
      const cookieHeader = '_ga=GA1.2.123; _fbp=fb.1.123'
      const names = trackerCookieNamesToClear(cookieHeader, { experience: true, marketing: true })
      expect(names).toHaveLength(0)
    })
  })

  describe('clearRejectedTrackerCookies', () => {
    it('clears cookies for rejected categories', () => {
      document.cookie = '_ga=GA1.2.123; _fbp=fb.1.123; i18nextLng=en; Path=/'
      clearRejectedTrackerCookies({ experience: false, marketing: false })

      expect(document.cookie).not.toContain('_ga=')
      expect(document.cookie).not.toContain('_fbp=')
      expect(document.cookie).toContain('i18nextLng=en')
    })
  })
})