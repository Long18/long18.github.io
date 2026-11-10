import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages } from '../../src/plain/plain-page-list';
import { parseWorksQuery, worksHref, WORKS_LAYOUTS } from '../../src/plain/works/works-query';

const snapshot = loadSnapshot('en');
const published = snapshot.projects.filter((project) => project.published);
const indexPage = listPages(snapshot).find((page) => page.path === '/projects/')!;
const render = (search: string) =>
  renderToStaticMarkup(<PlainDocument page={indexPage} snapshot={snapshot} search={search} />);

describe('works cards layout: query', () => {
  it('is the fourth layout, after Deck', () => {
    expect(WORKS_LAYOUTS).toEqual(['showcase', 'grid', 'deck', 'cards']);
    expect(parseWorksQuery('?layout=cards')).toEqual({ layout: 'cards', cat: null });
    expect(worksHref('/projects/', { layout: 'cards', cat: 'game' })).toBe('/projects/?layout=cards&cat=game');
  });
});

describe('works cards layout: markup', () => {
  it('offers the layout in the toolbar next to the others, as a real link', () => {
    const html = render('?layout=cards');
    expect(html).toContain('href="/projects/?layout=cards" aria-current="page"');
    expect(html).toContain('href="/projects/?layout=deck"');
    expect(html).toContain('<span class="pill__text">Cards</span>');
  });

  it('renders every project as a plain link until the page is interactive (and without JavaScript)', () => {
    const html = render('?layout=cards');
    expect(html).toContain('<ul class="floor__plain">');
    expect(html.match(/<li><a href="\/projects\/[^"]+\/">/g)).toHaveLength(published.length);
    expect(html).not.toContain('floor__stage'); // the 3D floor mounts in the browser only
    expect(html).toContain(`${published.length} projects`);
  });

  it('keeps the category filter', () => {
    const category = snapshot.categories.find((row) => row.published && published.some((p) => p.category_id === row.id))!;
    const count = published.filter((project) => project.category_id === category.id).length;
    const html = render(`?layout=cards&cat=${category.slug}`);
    expect(html.match(/<li><a href="\/projects\/[^"]+\/">/g)).toHaveLength(count);
    expect(html).toContain(`href="/projects/?layout=cards&amp;cat=${category.slug}" aria-current="page"`);
  });
});
