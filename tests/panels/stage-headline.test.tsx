import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { StageHeadline } from '../../src/panels/stage-headline';

describe('StageHeadline', () => {
  it('uses display type and a small subtitle line', () => {
    const html = renderToStaticMarkup(
      <StageHeadline
        headline="William"
        subtitle="Game Engineer"
        phase="in"
        reducedMotion={false}
      />,
    );
    expect(html).toContain('stage-headline__title');
    expect(html).toContain('stage-headline__subtitle');
    expect(html).toContain('William');
    expect(html).toContain('Game Engineer');
  });
});