import { describe, expect, it } from 'vitest';

import {
  filterSessions,
  optionValues,
  pathSummary,
  type JourneyFilters,
} from '../../src/admin/insights/journeys/journeys-filter-logic';
import type { JourneySessionRow } from '../../src/admin/insights/journeys/journeys-logic';

const ev = (page_path: string, at: string, event_name = 'page_view') => ({
  page_path,
  event_name,
  occurred_at: `2026-12-08T10:${at}:00Z`,
});

describe('pathSummary', () => {
  it('lists pages in visit order and folds repeats of the same page', () => {
    const summary = pathSummary([ev('/works', '05'), ev('/', '00'), ev('/', '01'), ev('/projects/a', '09')]);
    expect(summary).toEqual({ pages: ['/', '/works', '/projects/a'], more: 0 });
  });

  it('keeps the first three pages and counts the rest', () => {
    const summary = pathSummary([ev('/', '00'), ev('/a', '01'), ev('/b', '02'), ev('/c', '03'), ev('/d', '04')]);
    expect(summary).toEqual({ pages: ['/', '/a', '/b'], more: 2 });
  });

  it('shows a page visited again later as a new step', () => {
    expect(pathSummary([ev('/', '00'), ev('/a', '01'), ev('/', '02')]).pages).toEqual(['/', '/a', '/']);
  });
});

const row = (over: Partial<JourneySessionRow>): JourneySessionRow => ({
  id: 's',
  visitor_id: 'v',
  user_id: null,
  ignored: false,
  started_at: '2026-12-08T10:00:00Z',
  landing_path: '/',
  device_type: 'desktop',
  source: 'direct',
  campaign: 'none',
  events: 1,
  visitorName: 'Anonymous visitor',
  visitorEmail: null,
  avatarUrl: null,
  pages: 1,
  path: { pages: ['/'], more: 0 },
  visited: ['/'],
  country: null,
  city: null,
  ...over,
});

describe('filterSessions', () => {
  const rows = [
    row({ id: 'a', user_id: 'u', source: 'linkedin', device_type: 'mobile', visited: ['/', '/works'], country: 'Vietnam' }),
    row({ id: 'b', source: 'direct', visited: ['/'], country: 'Japan' }),
  ];
  const none: JourneyFilters = { who: 'all', source: '', device: '', page: '', country: '' };

  it('keeps every row with no filter set', () => {
    expect(filterSessions(rows, none)).toHaveLength(2);
  });

  it('narrows by signed-in state, source, device, a page viewed and country together', () => {
    expect(filterSessions(rows, { ...none, who: 'signedIn' }).map((r) => r.id)).toEqual(['a']);
    expect(filterSessions(rows, { ...none, who: 'anonymous' }).map((r) => r.id)).toEqual(['b']);
    expect(filterSessions(rows, { ...none, page: '/works' }).map((r) => r.id)).toEqual(['a']);
    expect(filterSessions(rows, { ...none, country: 'Japan', source: 'direct' }).map((r) => r.id)).toEqual(['b']);
    expect(filterSessions(rows, { ...none, device: 'mobile', source: 'direct' })).toEqual([]);
  });

  it('offers each source once, most used first', () => {
    const many = [...rows, row({ id: 'c', source: 'linkedin' })];
    expect(optionValues(many, (r) => r.source)).toEqual(['linkedin', 'direct']);
  });
});
