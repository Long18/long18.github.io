import { describe, expect, it } from 'vitest';

import { stageSiteText } from '../../src/content/snapshot/fixture-stage-text';
import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { stageCopy } from '../../src/content/stage-copy';

describe('press-start bubble words', () => {
  it('has all six words in English and Vietnamese in the fixture fallback that fetch-rows fills in', () => {
    for (let n = 1; n <= 6; n += 1) {
      const row = stageSiteText.find((r) => r.key === `stage.press-start.bubble-${n}`);
      expect(row?.value.en.length).toBeGreaterThan(0);
      expect(row?.value.vi.length).toBeGreaterThan(0);
    }
  });
  it('reaches the snapshot the set reads, in both locales', () => {
    for (const locale of ['en', 'vi'] as const) {
      const copy = stageCopy(loadSnapshot(locale), locale, 'press-start');
      for (let n = 1; n <= 6; n += 1) expect(copy[`bubble-${n}`]).toBeTruthy();
    }
  });
});
