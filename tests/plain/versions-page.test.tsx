import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages } from '../../src/plain/plain-page-list';

function render(locale: 'en' | 'vi') {
  const snapshot = loadSnapshot(locale);
  const page = listPages(snapshot).find((p) => p.routeId === 'versions' && p.locale === locale)!;
  return { html: renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />), snapshot };
}

describe('plain versions page', () => {
  it('shows every version with its palette swatches and era face on the summary', () => {
    const { html } = render('en');
    for (const v of ['v1', 'v2', 'v3']) expect(html).toContain(`href="/archive/${v}/"`);
    expect(html.match(/class="versions__swatch"/g)!.length).toBeGreaterThanOrEqual(12);
    expect(html).toContain('var(--lineage-orange-yellow)');
    expect(html).toContain('var(--lineage-font-v1)');
    expect(html).toContain('var(--font-display)');
    expect(html).toMatch(/class="versions__name"/);
    expect(html).toMatch(/class="versions__ghost"/);
    expect(html).not.toMatch(/#[0-9a-f]{6}/i);
  });

  it('reads its text from content in both locales', () => {
    for (const locale of ['en', 'vi'] as const) {
      const { html, snapshot } = render(locale);
      for (const v of ['v1', 'v2', 'v3', 'v4']) {
        const text = snapshot.siteText[`versions.${v}.summary`]!;
        expect(text).toBeTruthy();
        expect(html).toContain(text.replace(/&/g, '&amp;').replace(/'/g, '&#x27;'));
      }
    }
    expect(render('vi').snapshot.siteText['versions.v1.summary']).not.toBe(render('en').snapshot.siteText['versions.v1.summary']);
  });
});
