import { describe, expect, it } from 'vitest';

import {
  emptyProjectMetrics,
  formatDownloadsLine,
  metricsSourceFieldErrors,
  parseMetricValue,
  parseMetricsJson,
  readMetricsDraft,
  stringifyProjectMetrics,
} from '../../../src/admin/projects/projects-helpers';

const fieldCopy = {
  packageRequired: 'Package ID is required.',
  figureRequired: 'Enter a download figure.',
  asOfRequired: 'Pick the snapshot month.',
};

describe('formatDownloadsLine', () => {
  it('returns null when there are no sources', () => {
    expect(formatDownloadsLine(emptyProjectMetrics())).toBeNull();
  });

  it('uses only the first row, even if a later row is complete', () => {
    expect(
      formatDownloadsLine({
        downloads: {
          mode: 'live',
          sources: [
            {
              store: 'google_play',
              source: '',
              value: 0,
              as_of: null,
              fetched_at: null,
            },
            {
              store: 'app_store',
              source: '1',
              value: 50000,
              as_of: null,
              fetched_at: null,
            },
          ],
        },
      }),
    ).toBeNull();
  });

  it('formats a number with a plus suffix', () => {
    const metrics = {
      downloads: {
        mode: 'as_of' as const,
        sources: [
          {
            store: 'google_play' as const,
            source: 'com.hd.heroic.defense',
            value: 200000,
            as_of: '2025-01',
            fetched_at: null,
          },
        ],
      },
    };
    expect(formatDownloadsLine(metrics)).toBe('200000+ downloads');
  });

  it('formats a string value without a plus', () => {
    const metrics = {
      downloads: {
        mode: 'live' as const,
        sources: [
          {
            store: 'app_store' as const,
            source: '1',
            value: '250K+',
            as_of: null,
            fetched_at: null,
          },
        ],
      },
    };
    expect(formatDownloadsLine(metrics)).toBe('250K+ downloads');
  });
});

describe('metricsSourceFieldErrors', () => {
  it('flags empty package and figure', () => {
    expect(
      metricsSourceFieldErrors(
        {
          store: 'google_play',
          source: '',
          value: 0,
          as_of: null,
          fetched_at: null,
        },
        'live',
        fieldCopy,
      ),
    ).toEqual({
      source: fieldCopy.packageRequired,
      value: fieldCopy.figureRequired,
    });
  });

  it('requires a month in snapshot mode', () => {
    expect(
      metricsSourceFieldErrors(
        {
          store: 'google_play',
          source: 'com.app',
          value: 10,
          as_of: null,
          fetched_at: null,
        },
        'as_of',
        fieldCopy,
      ).as_of,
    ).toBe(fieldCopy.asOfRequired);
  });
});

describe('parseMetricValue', () => {
  it('keeps digit-only input as a number', () => {
    expect(parseMetricValue('200000')).toBe(200000);
  });

  it('keeps non-numeric input as a string', () => {
    expect(parseMetricValue('250K+')).toBe('250K+');
  });

  it('treats a blank figure as zero while typing', () => {
    expect(parseMetricValue('')).toBe(0);
  });
});

describe('readMetricsDraft', () => {
  it('keeps an incomplete store row while typing', () => {
    const draft = readMetricsDraft(
      stringifyProjectMetrics({
        downloads: {
          mode: 'live',
          sources: [
            {
              store: 'google_play',
              source: '',
              value: 0,
              as_of: null,
              fetched_at: null,
            },
          ],
        },
      }),
    );
    expect(draft.downloads.sources).toHaveLength(1);
    expect(parseMetricsJson(stringifyProjectMetrics(draft)).ok).toBe(false);
  });
});

describe('parseMetricsJson', () => {
  it('round-trips seeded metrics', () => {
    const metrics = {
      downloads: {
        mode: 'as_of' as const,
        sources: [
          {
            store: 'google_play' as const,
            source: 'com.hd.heroic.defense',
            value: 200000,
            as_of: '2025-01',
            fetched_at: null,
          },
        ],
      },
    };
    const text = stringifyProjectMetrics(metrics);
    const parsed = parseMetricsJson(text);
    expect(parsed).toEqual({ ok: true, value: metrics });
  });

  it('rejects snapshot rows without a month', () => {
    const parsed = parseMetricsJson(
      stringifyProjectMetrics({
        downloads: {
          mode: 'as_of',
          sources: [
            {
              store: 'google_play',
              source: 'com.app',
              value: 1000,
              as_of: null,
              fetched_at: null,
            },
          ],
        },
      }),
    );
    expect(parsed.ok).toBe(false);
  });
});
