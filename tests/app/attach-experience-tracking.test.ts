import { beforeEach, describe, expect, it, vi } from 'vitest'
import { create } from 'zustand'

import type { ExperienceSnapshot } from '../../src/engine/core/snapshot'

const trackEvent = vi.hoisted(() => vi.fn())
vi.mock('../../src/analytics/track', () => ({ trackEvent }))

import { attachExperienceTracking } from '../../src/app/attach-experience-tracking'

const base = { phase: 'gate', stageId: '0', stageIndex: 0 } as ExperienceSnapshot

function makeStore() {
  return create<{ snapshot: ExperienceSnapshot }>(() => ({ snapshot: base }))
}

describe('attachExperienceTracking', () => {
  beforeEach(() => vi.clearAllMocks())

  it('emits stage_entered once per stage change', () => {
    const store = makeStore()
    const detach = attachExperienceTracking(store)
    store.setState({ snapshot: { ...base, phase: 'running', stageId: '1', stageIndex: 1 } })
    store.setState({ snapshot: { ...base, phase: 'running', stageId: '1', stageIndex: 1 } })
    store.setState({ snapshot: { ...base, phase: 'running', stageId: '2', stageIndex: 2 } })

    const entered = trackEvent.mock.calls.filter(([e]) => e.event_name === 'stage_entered')
    expect(entered.map(([e]) => e.properties)).toEqual([
      { stage: '1', stage_index: 1 },
      { stage: '2', stage_index: 2 },
    ])
    detach()
    store.setState({ snapshot: { ...base, stageId: '3' } })
    expect(trackEvent).toHaveBeenCalledTimes(5) // 2 entered, 2 completed, 1 gate passed
  })

  it('emits stage_completed when the scroll moves on to the next stage, not on a jump', () => {
    const store = makeStore()
    attachExperienceTracking(store)
    store.setState({ snapshot: { ...base, phase: 'running', stageId: '1', stageIndex: 1 } })
    store.setState({ snapshot: { ...base, phase: 'running', stageId: '3', stageIndex: 3 } })
    store.setState({ snapshot: { ...base, phase: 'running', stageId: '2', stageIndex: 2 } })
    const completed = trackEvent.mock.calls.filter(([e]) => e.event_name === 'stage_completed')
    expect(completed.map(([e]) => e.properties)).toEqual([{ stage: '0', stage_index: 0 }])
  })

  it('emits gate_passed when the gate phase ends', () => {
    const store = makeStore()
    attachExperienceTracking(store)
    store.setState({ snapshot: { ...base, phase: 'running' } })
    expect(trackEvent).toHaveBeenCalledWith(
      expect.objectContaining({ event_name: 'gate_passed', properties: { stage: '0' } }),
    )
    store.setState({ snapshot: { ...base, phase: 'running', stageIndex: 0 } })
    expect(trackEvent).toHaveBeenCalledTimes(1)
  })
})
