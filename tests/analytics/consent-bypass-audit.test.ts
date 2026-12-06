import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { globSync } from 'glob'
import { findHardcodedTrackers, TRACKER_HOSTS } from '../../src/analytics/consent-bypass-probe'

describe('Consent bypass audit', () => {
  /** Scans source files for tracker hosts that lack consent gate markers. */
  it('no hardcoded tracker hosts outside consent gate', () => {
    const files = globSync('src/**/*.{ts,tsx,js,jsx}', { ignore: ['**/node_modules/**'] })
    const sourceFiles = files.map((path) => ({
      path,
      source: readFileSync(path, 'utf-8'),
    }))

    const findings = findHardcodedTrackers(sourceFiles)
    expect(findings).toHaveLength(0)
  })

  /** Ensures the tracker host list is current and comprehensive. */
  it('tracker hosts list covers known third-party analytics', () => {
    const requiredHosts = [
      'google-analytics.com',
      'googletagmanager.com',
      'connect.facebook.net',
      'hotjar.com',
      'clarity.ms',
      'mixpanel.com',
      'amplitude.com',
      'segment.io',
      'posthog.com',
      'va.vercel-scripts.com',
      'vitals.vercel-insights.com',
      'sentry.io',
    ]

    for (const host of requiredHosts) {
      expect(TRACKER_HOSTS).toContain(host)
    }
  })
})