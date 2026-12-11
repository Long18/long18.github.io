import { afterEach, describe, expect, it, vi } from 'vitest'

import { clientHints, clientHintsFromValues, visitContext } from '../../src/analytics/visit-context'

describe('visitContext', () => {
  it('returns viewport and timezone from the window', () => {
    expect(visitContext()).toMatchObject({
      viewport: expect.stringMatching(/^\d+x\d+$/),
      timezone: expect.any(String),
    })
  })
})

describe('clientHintsFromValues', () => {
  it('keeps model, platform and brands the browser returned', () => {
    expect(
      clientHintsFromValues({
        model: 'Pixel 8',
        platform: 'Android',
        platformVersion: '14.0.0',
        fullVersionList: [
          { brand: 'Not A;Brand', version: '99.0.0.0' },
          { brand: 'Chromium', version: '131.0.6778.85' },
          { brand: 'Google Chrome', version: '131.0.6778.85' },
        ],
      }),
    ).toEqual({
      device_model: 'Pixel 8',
      ua_platform: 'Android',
      ua_platform_version: '14.0.0',
      ua_brands: [
        { brand: 'Not A;Brand', version: '99.0.0.0' },
        { brand: 'Chromium', version: '131.0.6778.85' },
        { brand: 'Google Chrome', version: '131.0.6778.85' },
      ],
    })
  })

  it('turns empty model and missing brands into null fields', () => {
    expect(clientHintsFromValues({ model: '  ', platform: 'macOS', platformVersion: '14.5.0' })).toEqual({
      device_model: null,
      ua_platform: 'macOS',
      ua_platform_version: '14.5.0',
      ua_brands: null,
    })
  })
})

describe('clientHints', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns null when userAgentData is missing', async () => {
    vi.stubGlobal('navigator', { userAgentData: undefined })
    expect(await clientHints()).toBeNull()
  })

  it('reads high-entropy values when the API is present', async () => {
    vi.stubGlobal('navigator', {
      userAgentData: {
        getHighEntropyValues: vi.fn().mockResolvedValue({
          model: 'SM-S911B',
          platform: 'Android',
          platformVersion: '14.0.0',
          fullVersionList: [{ brand: 'Google Chrome', version: '131.0.0.0' }],
        }),
      },
    })
    await expect(clientHints()).resolves.toMatchObject({
      device_model: 'SM-S911B',
      ua_platform: 'Android',
      ua_platform_version: '14.0.0',
    })
  })

  it('returns null when the hints call times out', async () => {
    vi.stubGlobal('navigator', {
      userAgentData: {
        getHighEntropyValues: () => new Promise(() => {}),
      },
    })
    await expect(clientHints(10)).resolves.toBeNull()
  })
})
