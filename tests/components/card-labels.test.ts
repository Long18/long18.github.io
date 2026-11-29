import { describe, expect, it } from 'vitest';

import { cardLabels } from '../../src/components/cards/card-labels';
import { fill } from '../../src/i18n/messages';

describe('cardLabels', () => {
  it('counts the fold in each language, sign included', () => {
    expect(fill(cardLabels('en', '').fold, { n: '2' })).toBe('Folds open ×2');
    expect(fill(cardLabels('vi', '').fold, { n: '3' })).toBe('Gập mở ×3');
  });
});
