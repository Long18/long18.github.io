import { describe, expect, it } from 'vitest';

import type { VisitorJourneySession, VisitorJourneyTimelineEvent } from '../../src/admin/insights/enhanced-types';
import { buildStory, daysAgo, formatDuration, pageLabel, visitContextLine, visitSource } from '../../src/admin/insights/journeys/visitor-story-logic';

const session: VisitorJourneySession = {
  id: 's1',
  startedAt: '2026-12-08T10:00:00.000Z',
  lastSeenAt: '2026-12-08T10:05:00.000Z',
  landingPath: '/',
  landingReferrer: 'https://www.linkedin.com/feed/',
  entryLink: '/',
  deviceType: 'mobile',
  locale: 'vi-VN',
  country: 'Vietnam',
  city: 'Hanoi',
  networkOrg: 'Viettel Group',
  browser: 'Safari',
  os: 'iOS',
  viewport: '390x844',
  timezone: 'Asia/Ho_Chi_Minh',
  deviceModel: null,
  eventCount: 0,
};

const event = (eventName: string, at: string, properties: Record<string, unknown> = {}, pagePath = '/') =>
  ({
    sessionId: 's1',
    sessionStartedAt: session.startedAt,
    eventName,
    pagePath,
    properties,
    occurredAt: `2026-12-08T10:${at}.000Z`,
    relativeSec: 0,
    userState: 'anonymous',
  }) as VisitorJourneyTimelineEvent;

describe('visitor story', () => {
  it('reads each step in words with the time spent on it', () => {
    const steps = buildStory(session, [
      event('session_started', '00:00'),
      event('page_view', '00:00'),
      event('stage_entered', '00:10', { stage: 'intro' }),
      event('stage_completed', '00:50', { stage: 'intro' }),
      event('stage_entered', '00:50', { stage: 'works' }),
      event('page_view', '02:10', {}, '/projects/crypto-quest/'),
      event('project_section_viewed', '02:30', { section: 'gameplay' }, '/projects/crypto-quest/'),
      event('project_section_viewed', '02:40', { section: 'gameplay' }, '/projects/crypto-quest/'),
      event('project_link_clicked', '04:00', { kind: 'github', project_id: 'crypto-quest', link_host: 'github.com' }),
      event('page_left', '04:30', { scroll_pct: 80 }, '/projects/crypto-quest/'),
    ]);
    expect(steps.map((s) => [s.offsetSec, s.label, s.dwellSec])).toEqual([
      [0, 'Opened home', 10],
      [10, 'Watched the intro stage', 40],
      [50, 'Watched the works stage', 80],
      [130, 'Opened project crypto-quest', 20],
      [150, 'Read section “gameplay”', 90],
      [240, 'Clicked the github link of crypto-quest (github.com)', 30],
      [270, 'Left or switched tab on project crypto-quest, scrolled 80%', null],
    ]);
    expect(steps[3].kind).toBe('project');
  });

  it('ignores events of other sessions', () => {
    expect(buildStory(session, [{ ...event('page_view', '00:00'), sessionId: 'other' }])).toEqual([]);
  });

  it('names where a visit came from', () => {
    expect(visitSource(session)).toBe('LinkedIn');
    expect(visitSource({ landingReferrer: null, entryLink: '/?utm_source=cv' })).toBe('cv');
    expect(visitSource({ landingReferrer: null, entryLink: '/' })).toBe('direct');
    expect(visitSource({ landingReferrer: 'https://blog.example.com/x', entryLink: '/' })).toBe('blog.example.com');
  });

  it('sums up who visited on one line', () => {
    expect(visitContextLine(session)).toBe('Hanoi, Vietnam · Viettel Group · Safari on iOS · mobile 390x844 · from LinkedIn');
    expect(visitContextLine({ ...session, city: null, country: null, networkOrg: null, browser: null, os: null })).toBe(
      'Asia/Ho_Chi_Minh · mobile 390x844 · from LinkedIn',
    );
    expect(visitContextLine({ ...session, deviceModel: 'Pixel 8' })).toBe(
      'Hanoi, Vietnam · Viettel Group · Safari on iOS · Pixel 8 mobile 390x844 · from LinkedIn',
    );
  });

  it('formats durations and page names', () => {
    expect([formatDuration(9), formatDuration(75), formatDuration(120), formatDuration(3720)]).toEqual(['9s', '1m 15s', '2m', '1h 2m']);
    expect(pageLabel('/vi/projects/the-brave/')).toBe('project the-brave');
    expect(pageLabel('/about/')).toBe('/about/');
  });
});

describe('daysAgo', () => {
  const now = new Date(2026, 11, 8, 0, 30);
  it('counts calendar days, not 24 h spans', () => {
    expect(daysAgo(new Date(2026, 11, 7, 23, 50).toISOString(), now)).toBe(1);
    expect(daysAgo(new Date(2026, 11, 8, 0, 5).toISOString(), now)).toBe(0);
  });

  it('is null for a value that is not a date', () => {
    expect(daysAgo('not a date', now)).toBeNull();
  });
});
