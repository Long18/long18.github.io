import { beforeEach, describe, expect, it, vi } from 'vitest'

const journey = vi.hoisted(() => ({ trackEvent: vi.fn(), pageView: vi.fn() }))
const anonymous = vi.hoisted(() => ({ trackEvent: vi.fn(), pageView: vi.fn() }))

vi.mock('../../src/analytics/journey-tracking/manager', () => ({ journeyTracking: journey }))
vi.mock('../../src/analytics/anonymous-telemetry/manager', () => ({ anonymousTelemetry: anonymous }))

import { trackEvent, trackPageView } from '../../src/analytics/track'

describe('analytics facade', () => {
  beforeEach(() => vi.clearAllMocks())

  it('forwards an event to both tiers with the current path', () => {
    trackEvent({ event_name: 'sound_toggled', event_category: 'preference', properties: { on: true } })
    const expected = {
      event_name: 'sound_toggled',
      event_category: 'preference',
      page_path: '/',
      properties: { on: true },
    }
    expect(journey.trackEvent).toHaveBeenCalledWith(expected)
    expect(anonymous.trackEvent).toHaveBeenCalledWith(expected)
  })

  it('keeps an explicit page path', () => {
    trackEvent({ event_name: 'page_view', event_category: 'navigation', page_path: '/projects/' })
    expect(journey.trackEvent).toHaveBeenCalledWith(expect.objectContaining({ page_path: '/projects/' }))
  })

  it('forwards a page view to both tiers, path only', () => {
    trackPageView('/about/')
    expect(journey.pageView).toHaveBeenCalledWith('/about/')
    expect(anonymous.pageView).toHaveBeenCalledWith('/about/')
  })
})
