import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { SubjectOutlineSlot } from '../../src/panels/subject-outline-slot';

describe('SubjectOutlineSlot', () => {
  it('marks press-start as a ring slot', () => {
    const html = renderToString(<SubjectOutlineSlot stageId="press-start" active />);
    expect(html).toContain('data-subject-slot');
    expect(html).toContain('data-size="ring"');
    expect(html).toContain('data-active="true"');
    expect(html).toContain('aria-hidden="true"');
  });

  it('anchors shipped stage on the left', () => {
    const html = renderToString(<SubjectOutlineSlot stageId="shipped" active />);
    expect(html).toContain('data-anchor="left"');
  });
});