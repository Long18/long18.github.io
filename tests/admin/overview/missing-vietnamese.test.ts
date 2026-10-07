import { describe, expect, it } from 'vitest';

import { countMissingVietnamese } from '../../../src/admin/overview/missing-vietnamese';

describe('countMissingVietnamese', () => {
  it('counts empty vi sides when english is filled', () => {
    const n = countMissingVietnamese({
      profile: [
        {
          id: 'p1',
          display_name: 'P',
          full_name: 'P',
          role: { en: 'Engineer', vi: '' },
          location: { en: 'HCMC', vi: 'HCMC' },
          statement: { en: 'Hi', vi: '' },
          email: 'a@b.c',
          links: [],
          avatar_path: null,
          resume_path: null,
          resume_url: null,
        },
      ],
      experience: [],
      education: [],
      projects: [],
      categories: [],
      siteText: [{ key: 'stage.1.title', value: { en: 'Press', vi: '' } }],
    });
    expect(n).toBe(3);
  });
});