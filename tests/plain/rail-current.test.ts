import { describe, expect, it } from 'vitest';

import { railCurrentAt } from '../../src/plain/project/use-rail-current';

const ids = ['story', 'gameplay', 'results'];

describe('railCurrentAt', () => {
  it('keeps what the observer saw while the page is mid-scroll', () => {
    expect(railCurrentAt(ids, 'gameplay', { scrollY: 900, innerHeight: 800, scrollHeight: 4000 })).toBe('gameplay');
  });

  it('marks the last section at the bottom, even when it never reaches the middle', () => {
    expect(railCurrentAt(ids, 'gameplay', { scrollY: 3200, innerHeight: 800, scrollHeight: 4000 })).toBe('results');
  });

  it('clears the mark above the first section', () => {
    expect(railCurrentAt(ids, 'story', { scrollY: 0, innerHeight: 800, scrollHeight: 4000 }, 600)).toBeNull();
  });
});
