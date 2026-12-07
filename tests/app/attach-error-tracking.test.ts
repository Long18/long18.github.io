import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const trackEvent = vi.hoisted(() => vi.fn())
vi.mock('../../src/analytics/track', () => ({ trackEvent }))

import { attachErrorTracking } from '../../src/app/attach-error-tracking'

let detach: () => void = () => {}

function rejection(reason: unknown): Event {
  const event = new Event('unhandledrejection')
  Object.assign(event, { reason })
  return event
}

describe('attachErrorTracking', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    detach = attachErrorTracking(window)
  })
  afterEach(() => detach())

  it('reports window errors with path-only sources and truncated messages', () => {
    window.dispatchEvent(
      new ErrorEvent('error', {
        message: `boom at https://cdn.example.com/a/b.js?sig=secret ${'x'.repeat(400)}`,
        filename: 'https://long18.github.io/assets/index.js?v=1',
        lineno: 12,
      }),
    )
    const [event] = trackEvent.mock.calls[0]
    expect(event.event_name).toBe('error_boundary_caught')
    expect(event.event_category).toBe('error')
    expect(event.properties.source).toBe('/assets/index.js')
    expect(event.properties.line).toBe(12)
    expect(event.properties.error_message.startsWith('boom at /a/b.js ')).toBe(true)
    expect(event.properties.error_message.length).toBeLessThanOrEqual(200)
    expect(JSON.stringify(event)).not.toContain('secret')
  })

  it('reports unhandled rejections once per message', () => {
    window.dispatchEvent(rejection(new Error('nope')))
    window.dispatchEvent(rejection(new Error('nope')))
    expect(trackEvent).toHaveBeenCalledTimes(1)
    expect(trackEvent.mock.calls[0][0]).toMatchObject({ event_name: 'api_error', properties: { error_message: 'nope' } })
  })

  it('stops after detach', () => {
    detach()
    window.dispatchEvent(rejection('late'))
    expect(trackEvent).not.toHaveBeenCalled()
  })
})
