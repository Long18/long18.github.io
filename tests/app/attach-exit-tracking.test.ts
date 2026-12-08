import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const trackEvent = vi.hoisted(() => vi.fn())
vi.mock('../../src/analytics/track', () => ({ trackEvent }))

import { attachExitTracking, setExitStage } from '../../src/app/attach-exit-tracking'

let detach: () => void = () => {}
let visibility: DocumentVisibilityState = 'visible'

function hide() {
  visibility = 'hidden'
  document.dispatchEvent(new Event('visibilitychange'))
}

describe('attachExitTracking', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    visibility = 'visible'
    vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility)
    setExitStage(null, 0)
    detach = attachExitTracking(window)
  })
  afterEach(() => {
    detach()
    vi.restoreAllMocks()
  })

  it('reports the stage and its progress inside the experience', () => {
    setExitStage('works', 0.6)
    hide()
    expect(trackEvent).toHaveBeenCalledWith(
      expect.objectContaining({ event_name: 'page_left', properties: { stage: 'works', stage_progress: 60 } }),
    )
  })

  it('reports scroll depth on a plain page', () => {
    vi.spyOn(document.documentElement, 'scrollHeight', 'get').mockReturnValue(2000)
    Object.assign(window, { innerHeight: 1000, scrollY: 250 })
    hide()
    expect(trackEvent).toHaveBeenCalledWith(expect.objectContaining({ properties: { scroll_pct: 25 } }))
  })

  it('sends nothing when the page becomes visible', () => {
    document.dispatchEvent(new Event('visibilitychange'))
    expect(trackEvent).not.toHaveBeenCalled()
  })

  it('stops after detach', () => {
    detach()
    hide()
    expect(trackEvent).not.toHaveBeenCalled()
  })
})
