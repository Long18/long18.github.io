import { describe, expect, it } from 'vitest';

import { visitorIdsOf } from '../../src/admin/insights/journeys/journeys-bulk-logic';
import type { VisitorSessions } from '../../src/admin/insights/journeys/visitor-group-logic';

const group = (id: string, browsers: string[]) =>
  ({ id, sessions: browsers.map((visitor_id) => ({ visitor_id })) }) as unknown as VisitorSessions;

describe('visitorIdsOf', () => {
  it('lists each browser behind the chosen rows once, and only those', () => {
    const groups = [group('user-1', ['b1', 'b2', 'b1']), group('b3', ['b3']), group('b4', ['b4'])];
    expect(visitorIdsOf(groups, new Set(['user-1', 'b3']))).toEqual(['b1', 'b2', 'b3']);
    expect(visitorIdsOf(groups, new Set())).toEqual([]);
  });
});
