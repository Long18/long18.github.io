import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { InkCoin } from '../../src/components/ink/ink-coin';

describe('InkCoin', () => {
  it('is decorative and stamps the mark it is given, with no hardcoded letter or colour', () => {
    const marked = renderToStaticMarkup(<InkCoin mark={<span data-testid="mark">★</span>} size="100%" />);
    expect(marked).toContain('aria-hidden="true"');
    expect(marked).toContain('★');
    expect(marked).not.toContain('<text');
    expect(marked).not.toMatch(/#[0-9a-f]{3,6}\b/i);
  });
});