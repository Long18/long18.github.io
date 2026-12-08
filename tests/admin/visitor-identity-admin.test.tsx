import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { VisitorJourneyPayload } from '../../src/admin/insights/enhanced-types';
import { VisitorJourneySummary } from '../../src/admin/insights/journeys/visitor-journey-summary';
import { buildActivityRows } from '../../src/admin/overview/visitors/visitors-sessions';

const AVATAR = 'https://avatars.githubusercontent.com/u/1';

describe('who a signed-in visitor is, in the admin', () => {
  it('Overview rows take the provider name and picture before the profile name', () => {
    const session = { id: 's', visitor_id: 'v', started_at: '', landing_path: '/', device_type: null };
    const rows = buildActivityRows(
      [
        { ...session, user_id: 'u1' },
        { ...session, id: 's2', user_id: 'u2' },
        { ...session, id: 's3', user_id: null },
      ],
      new Map([['u1', 'Visitor'], ['u2', 'Profile name']]),
      'Anonymous',
      new Map([
        ['u1', { email: 'ada@example.test', name: 'Ada', avatarUrl: AVATAR }],
      ]),
    );
    expect(rows.map((r) => [r.displayName, r.avatarUrl])).toEqual([
      ['Ada', AVATAR],
      ['Profile name', null],
      ['Anonymous', null],
    ]);
  });

  it('the visitor journey shows the provider name and picture', () => {
    const journey = {
      visitorId: 'visitor-1',
      userId: 'u1',
      merged: false,
      mergedAt: null,
      profile: { displayName: 'Visitor', avatarUrl: 'https://tracker.example/p.gif', xpTotal: 10, level: 1 },
      identity: { email: 'ada@example.test', name: 'Ada', avatarUrl: AVATAR },
      attribution: null,
      sessions: [],
      timeline: [],
    } as VisitorJourneyPayload;
    const { container } = render(<VisitorJourneySummary journey={journey} />);
    expect(screen.getByRole('heading', { name: 'Ada' })).toBeInTheDocument();
    expect(screen.getByText('ada@example.test')).toBeInTheDocument();
    expect(container.querySelector('.avatar img')).toHaveAttribute('src', AVATAR);
  });

  it('an email-link account is shown by its email, not "Visitor"', () => {
    const journey = {
      visitorId: 'visitor-1',
      userId: 'u1',
      merged: false,
      mergedAt: null,
      profile: { displayName: 'Visitor', avatarUrl: null, xpTotal: 10, level: 1 },
      identity: { email: 'bob@example.test', name: null, avatarUrl: null },
      attribution: null,
      sessions: [],
      timeline: [],
    } as VisitorJourneyPayload;
    render(<VisitorJourneySummary journey={journey} />);
    expect(screen.getByRole('heading', { name: 'bob@example.test' })).toBeInTheDocument();
    expect(screen.getAllByText('bob@example.test')).toHaveLength(1);
  });

  it('a visitor with no provider identity keeps a letter, never the profile row’s own picture', () => {
    const journey = {
      visitorId: 'visitor-1',
      userId: 'u1',
      merged: false,
      mergedAt: null,
      profile: { displayName: 'Visitor', avatarUrl: 'https://tracker.example/p.gif', xpTotal: 10, level: 1 },
      identity: null,
      attribution: null,
      sessions: [],
      timeline: [],
    } as VisitorJourneyPayload;
    const { container } = render(<VisitorJourneySummary journey={journey} />);
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('.avatar')).toHaveTextContent('V');
  });
});

describe('identityName and identityEmail', () => {
  it('name first, then email; the email gets its own line only beside a name', async () => {
    const { identityEmail, identityName } = await import('../../src/admin/insights/visitor-identities');
    const both = { email: 'ada@example.test', name: 'Ada', avatarUrl: null };
    const emailOnly = { email: 'bob@example.test', name: null, avatarUrl: null };
    expect([identityName(both), identityEmail(both)]).toEqual(['Ada', 'ada@example.test']);
    expect([identityName(emailOnly), identityEmail(emailOnly)]).toEqual(['bob@example.test', null]);
    expect([identityName(undefined), identityEmail(undefined)]).toEqual([null, null]);
  });
});
