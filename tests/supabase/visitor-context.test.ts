import { describe, expect, it } from 'vitest'

import {
  isPublicIp,
  parseNetworkLookup,
  parseUserAgent,
  sessionContext,
} from '../../supabase/functions/track-client-event/visitor-context'

const IPHONE =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'
const EDGE =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36 Edg/131.0'
const CHROME_MAC =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

const network = { country: 'Vietnam', city: 'Hanoi', network_org: 'Viettel Group' }

describe('visitor context', () => {
  it('names browser and OS from the user agent', () => {
    expect(parseUserAgent(IPHONE)).toEqual({ browser: 'Safari', os: 'iOS' })
    expect(parseUserAgent(EDGE)).toEqual({ browser: 'Edge', os: 'Windows' })
    expect(parseUserAgent(CHROME_MAC)).toEqual({ browser: 'Chrome', os: 'macOS' })
    expect(parseUserAgent('Googlebot/2.1').browser).toBe('Bot')
    expect(parseUserAgent('')).toEqual({ browser: null, os: null })
  })

  it('reads a lookup answer and drops an error answer', () => {
    expect(parseNetworkLookup({ country_name: 'Vietnam', city: 'Hanoi', org: 'Viettel Group' })).toEqual(network)
    expect(parseNetworkLookup({ error: true, reason: 'RateLimited' })).toBeNull()
    expect(parseNetworkLookup(null)).toBeNull()
  })

  it('looks up public addresses only', () => {
    expect(isPublicIp('14.161.2.3')).toBe(true)
    expect(isPublicIp('192.168.1.4')).toBe(false)
    expect(isPublicIp('172.20.0.1')).toBe(false)
    expect(isPublicIp('0.0.0.0')).toBe(false)
  })

  it('keeps city and network only with Experience consent', () => {
    expect(sessionContext(IPHONE, network, true)).toMatchObject(network)
    const declined = sessionContext(IPHONE, network, false)
    expect(declined.country).toBe('Vietnam')
    expect(declined).not.toHaveProperty('city')
    expect(declined).not.toHaveProperty('network_org')
  })
})
