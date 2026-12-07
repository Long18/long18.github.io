import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const trackEvent = vi.hoisted(() => vi.fn())
vi.mock('../../src/analytics/track', () => ({ trackEvent }))

import { attachClickTracking } from '../../src/app/attach-click-tracking'

let detach: () => void = () => {}
const stay = (event: Event) => event.preventDefault() // jsdom cannot follow links

function click(html: string, selector: string) {
  document.body.innerHTML = html
  document.querySelector<HTMLElement>(selector)!.click()
  return trackEvent.mock.calls.at(-1)?.[0]
}

describe('attachClickTracking', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    detach = attachClickTracking(document)
    document.addEventListener('click', stay)
  })
  afterEach(() => {
    detach()
    document.removeEventListener('click', stay)
    document.body.innerHTML = ''
  })

  it('sends the element\'s data-track-event with its data-track fields', () => {
    expect(
      click('<button data-track-id="explore-view" data-track-event="works_layout_changed" data-track-layout="map"><span id="t">x</span></button>', '#t'),
    ).toEqual({
      event_name: 'works_layout_changed',
      event_category: 'interaction',
      properties: { target_key: 'explore-view', layout: 'map' },
    })
  })

  it('defaults an internal link to nav_click, reading the anchor inside a tracked wrapper', () => {
    expect(click('<li data-track-id="dock-about"><a id="t" href="/about/">x</a></li>', '#t')).toMatchObject({
      event_name: 'nav_click',
      properties: { target_key: 'dock-about' },
    })
  })

  it('defaults a tracked button to cta_click', () => {
    expect(click('<button id="t" data-track-id="stage-cta">x</button>', '#t')).toMatchObject({ event_name: 'cta_click' })
  })

  it('adds the host only for an off-site link', () => {
    const event = click(
      '<a id="t" data-track-id="project-source" data-track-event="project_link_clicked" data-track-kind="source" data-track-project-id="demo" href="https://github.com/x/y?token=1">x</a>',
      '#t',
    )
    expect(event).toEqual({
      event_name: 'project_link_clicked',
      event_category: 'interaction',
      properties: { target_key: 'project-source', kind: 'source', project_id: 'demo', link_host: 'github.com' },
    })
  })

  it('reduces mailto to its scheme', () => {
    expect(
      click('<a id="t" data-track-id="dock-email" data-track-event="contact_opened" href="mailto:me@example.com">x</a>', '#t'),
    ).toMatchObject({ event_name: 'contact_opened', properties: { target_key: 'dock-email', link_host: 'mailto' } })
  })

  it('ignores an event name the database does not accept', () => {
    expect(click('<button id="t" data-track-id="x" data-track-event="button_click">x</button>', '#t')).toMatchObject({
      event_name: 'cta_click',
    })
  })

  it('ignores untracked clicks', () => {
    click('<button id="t">x</button>', '#t')
    expect(trackEvent).not.toHaveBeenCalled()
  })
})
