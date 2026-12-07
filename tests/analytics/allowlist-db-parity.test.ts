import { describe, expect, it } from 'vitest'

import { ALLOWED_TRACKING_EVENT_NAMES } from '../../supabase/functions/track-client-event/allowlist'
import { ALLOWED_TRACKING_EVENTS, SERVER_ONLY_EVENTS } from '../../src/analytics/journey-tracking/allowed-events'

const migrations = import.meta.glob<string>('../../supabase/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
})

/** Event names in the newest migration that defines `user_tracking_events_name_check`. */
function databaseNames(): string[] {
  const pattern = /user_tracking_events_name_check\s+CHECK\s*\(\s*event_name\s+IN\s*\(([^)]*)\)/i
  const newest = Object.keys(migrations)
    .sort()
    .reverse()
    .map((path) => migrations[path].match(pattern))
    .find((match) => match !== null)
  if (!newest) throw new Error('no migration defines user_tracking_events_name_check')
  return [...newest[1].matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1])
}

describe('event allowlist matches the database', () => {
  it('finds the database check', () => {
    expect(databaseNames()).toContain('page_view')
  })

  it('sends only names the database accepts', () => {
    const db = new Set(databaseNames())
    expect(ALLOWED_TRACKING_EVENTS.filter((name) => !db.has(name))).toEqual([])
  })

  it('covers every database name a browser may send', () => {
    const allowed = new Set<string>(ALLOWED_TRACKING_EVENTS)
    const serverOnly = new Set<string>(SERVER_ONLY_EVENTS)
    expect(databaseNames().filter((name) => !allowed.has(name) && !serverOnly.has(name))).toEqual([])
  })

  it('keeps the generated edge allowlist equal to the client list', () => {
    expect([...ALLOWED_TRACKING_EVENT_NAMES]).toEqual([...ALLOWED_TRACKING_EVENTS])
  })
})
