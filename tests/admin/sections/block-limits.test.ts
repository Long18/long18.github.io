import { describe, expect, it } from 'vitest';

import type { ProjectBlockRow } from '../../../src/content/schema';
import {
  validateBlockDraft,
  markdownHasRawHtml,
  isOneSentence,
} from '../../../src/admin/sections/block-limits';

const baseBlock = (over: Partial<ProjectBlockRow> = {}): ProjectBlockRow => ({
  id: 'b1',
  section_id: 's1',
  kind: 'text',
  heading: null,
  body: { en: 'Hello', vi: '' },
  items: [],
  width: null,
  arrangement: null,
  motion: null,
  sort: 1,
  ...over,
});

describe('block-limits', () => {
  it('rejects raw HTML in text body', () => {
    expect(markdownHasRawHtml('<div>x</div>')).toBe(true);
    expect(markdownHasRawHtml('**bold** only')).toBe(false);
  });

  it('requires quote body to be one sentence', () => {
    expect(isOneSentence('One idea.')).toBe(true);
    expect(isOneSentence('First. Second')).toBe(false);
  });

  it('requires two to six card rows', () => {
    const one = validateBlockDraft(
      baseBlock({
        kind: 'cards',
        items: [{ title: { en: 'A' }, text: { en: '' } }],
      }),
    );
    expect(one).toContain('cards_count');

    const ok = validateBlockDraft(
      baseBlock({
        kind: 'cards',
        items: [
          { title: { en: 'A' }, text: { en: '' } },
          { title: { en: 'B' }, text: { en: '' } },
        ],
      }),
    );
    expect(ok).toHaveLength(0);
  });

  it('requires one to three stat rows with figures', () => {
    const empty = validateBlockDraft(baseBlock({ kind: 'stats', items: [] }));
    expect(empty).toContain('stats_count');

    const ok = validateBlockDraft(
      baseBlock({
        kind: 'stats',
        items: [{ figure: '10K+', caption: { en: 'caption' } }],
      }),
    );
    expect(ok).toHaveLength(0);
  });

  it('flags text blocks with HTML', () => {
    const codes = validateBlockDraft(
      baseBlock({ body: { en: '<script>x</script>', vi: '' } }),
    );
    expect(codes).toContain('text_html');
  });
});