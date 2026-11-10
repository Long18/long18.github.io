import { describe, expect, it } from 'vitest';

import { worksTags } from '../../src/plain/works/works-item';

describe('worksTags', () => {
  it('lists the category then the engine', () => {
    expect(worksTags('Games', 'Unity')).toEqual(['Games', 'Unity']);
  });

  it('keeps one tag when the category and the engine are the same word', () => {
    expect(worksTags('Web', 'Web')).toEqual(['Web']);
  });

  it('drops empty parts', () => {
    expect(worksTags(undefined, 'Unity')).toEqual(['Unity']);
    expect(worksTags('Games', '')).toEqual(['Games']);
  });
});
