import { describe, expect, it } from 'vitest';

import {
  PORTFOLIO_VISITOR_EVENT,
  toVisitorSnapshot,
  type PortfolioVisitorDetail,
} from '../../../src/hud/visitor/visitor-state';

describe('visitor state', () => {
  it('treats missing or level-zero detail as signed out', () => {
    expect(toVisitorSnapshot(null)).toBe(null);
    expect(toVisitorSnapshot(undefined)).toBe(null);
    expect(toVisitorSnapshot({ level: 0, xp: 0, next: 100 })).toBe(null);
  });

  it('keeps signed-in detail and exposes the portfolio event name', () => {
    const detail: PortfolioVisitorDetail = {
      level: 2,
      xp: 120,
      next: 250,
      awarded: 10,
    };
    expect(toVisitorSnapshot(detail)).toEqual(detail);
    expect(PORTFOLIO_VISITOR_EVENT).toBe('portfolio:visitor');
  });
});