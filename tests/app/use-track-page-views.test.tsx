import { StrictMode } from 'react'
import { act, render } from '@testing-library/react'
import { MemoryRouter, useNavigate } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const journey = vi.hoisted(() => ({ trackEvent: vi.fn(), pageView: vi.fn() }))
const anonymous = vi.hoisted(() => ({ trackEvent: vi.fn(), pageView: vi.fn() }))

vi.mock('../../src/analytics/journey-tracking/manager', () => ({ journeyTracking: journey }))
vi.mock('../../src/analytics/anonymous-telemetry/manager', () => ({ anonymousTelemetry: anonymous }))

import { useTrackPageViews } from '../../src/app/use-track-page-views'

let go: (path: string) => void = () => {}

function Probe() {
  useTrackPageViews()
  go = useNavigate()
  return null
}

describe('useTrackPageViews', () => {
  beforeEach(() => vi.clearAllMocks())

  it('emits one page_view on load and one per route change', () => {
    render(
      <StrictMode>
        <MemoryRouter initialEntries={['/']}>
          <Probe />
        </MemoryRouter>
      </StrictMode>,
    )
    expect(journey.pageView.mock.calls).toEqual([['/']])

    act(() => go('/projects/'))
    act(() => go('/projects/#top'))
    act(() => go('/about/'))

    expect(journey.pageView.mock.calls).toEqual([['/'], ['/projects/'], ['/about/']])
    expect(anonymous.pageView).toHaveBeenCalledTimes(3)
  })
})
