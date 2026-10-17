import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { InkCoin } from '../../src/components/ink/ink-coin';

describe('InkCoin', () => {
  it('is decorative, renders a custom mark, and stamps L when empty', () => {
    const bare = renderToStaticMarkup(<InkCoin />);
    expect(bare).toContain('aria-hidden="true"');
    expect(bare).toContain('>L</text>');

    const marked = renderToStaticMarkup(<InkCoin mark={<span data-testid="mark">★</span>} />);
    expect(marked).toContain('★');
    expect(marked).not.toContain('>L</text>');
  });
});