import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { listPages } from '../../src/plain/plain-page-list';
import { renderPage } from '../../src/plain/plain-page-render';

describe('plain page filters', () => {
  it('prerendered pages carry no duotone filter', () => {
    const snapshot = loadSnapshot('en');
    const page = listPages(snapshot).find((p) => p.routeId === 'projects')!;
    expect(renderPage(page, snapshot).html).not.toContain('ink-duotone');
  });
});
