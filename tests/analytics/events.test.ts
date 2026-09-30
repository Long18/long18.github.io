/* eslint-disable @typescript-eslint/ban-ts-comment -- read generated allowlist artifacts */
// @ts-nocheck
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import {
  ALLOWED_TRACKING_EVENT_NAMES,
  isAllowedTrackingEventName,
  isClientTrackableEventName,
  SERVER_ONLY_TRACKING_EVENT_NAMES,
} from '../../src/analytics/events';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');

function readNamesFromGeneratedTs(): string[] {
  const raw = readFileSync(
    join(root, 'supabase/functions/track-client-event/allowlist.ts'),
    'utf8',
  );
  const match = raw.match(/= (\[[\s\S]*?\]) as const;/);
  expect(match).toBeTruthy();
  return Function(`"use strict"; return (${match![1]});`)();
}

function readNamesFromSql(): string[] {
  const raw = readFileSync(
    join(root, 'supabase/snippets/event-allowlist.sql'),
    'utf8',
  );
  return [...raw.matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

describe('tracking event allowlist', () => {
  it('rejects unknown names and server-only client sends', () => {
    expect(isAllowedTrackingEventName('made_up_event')).toBe(false);
    expect(isClientTrackableEventName('xp_awarded')).toBe(false);
    expect(SERVER_ONLY_TRACKING_EVENT_NAMES.has('level_reached')).toBe(true);
  });

  it('matches generated edge allowlist and SQL snippet', () => {
    const canonical = [...ALLOWED_TRACKING_EVENT_NAMES].sort();
    expect(readNamesFromGeneratedTs().sort()).toEqual(canonical);
    expect(readNamesFromSql().sort()).toEqual(canonical);
  });

  it('every allowed name is accepted by the tracking migration check', () => {
    const migrations = readFileSync(join(root, 'supabase/migrations/20261123140000_tracking.sql'), 'utf8');
    const missing = ALLOWED_TRACKING_EVENT_NAMES.filter((name) => !migrations.includes(`'${name}'`));
    expect(missing).toEqual([]);
  });
});
