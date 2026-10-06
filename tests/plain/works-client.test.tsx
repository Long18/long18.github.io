import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages } from '../../src/plain/plain-page-list';
import {
  deckCardPos,
  deckDepth,
  deckGesture,
  deckPosition,
  deckStep,
  deckZ,
} from '../../src/plain/works/works-deck-state';
import { WorksSheet } from '../../src/plain/works/works-sheet';
import type { WorksItem } from '../../src/plain/works/works-item';

const snapshot = loadSnapshot('en');
const published = snapshot.projects.filter((project) => project.published);
const indexPage = listPages(snapshot).find((page) => page.path === '/projects/')!;
const render = (search: string) =>
  renderToStaticMarkup(<PlainDocument page={indexPage} snapshot={snapshot} search={search} />);

describe('works deck state', () => {
  it('puts the current card on top, three behind, and hides the rest', () => {
    expect([0, 1, 2, 3, 4].map((i) => deckDepth(i, 0, 5))).toEqual(['0', '1', '2', '3', 'hidden']);
    expect(deckDepth(0, 2, 5)).toBe('3');
    expect(deckZ(2, 2, 5)).toBe(10);
    expect(deckZ(1, 2, 5)).toBe(6);
  });

  it('steps with wrap-around and survives an empty deck', () => {
    expect(deckStep(4, 1, 5)).toBe(0);
    expect(deckStep(0, -1, 5)).toBe(4);
    expect(deckStep(0, 1, 0)).toBe(0);
    expect(deckPosition(2, 12)).toBe('3 / 12');
    expect(deckPosition(0, 0)).toBe('0 / 0');
    expect(deckCardPos(2, 12)).toBe('03 / 12');
  });

  it('reads a swipe over 60px as a step and anything shorter as a flip', () => {
    expect(deckGesture(-61)).toBe(1);
    expect(deckGesture(61)).toBe(-1);
    expect(deckGesture(60)).toBe('flip');
    expect(deckGesture(0)).toBe('flip');
  });
});

describe('works index client markup', () => {
  it('renders the deck as one stack with the first card on top and the controls', () => {
    const html = render('?layout=deck');
    expect(html.match(/<article class="deck__card"/g)).toHaveLength(published.length);
    expect(html.match(/data-depth="0"/g)).toHaveLength(1);
    expect(html).toContain('class="deck__stack" tabindex="0"');
    expect(html).toContain(`1 / ${published.length}`);
    expect(html).toContain('aria-label="Previous project"');
    expect(html).toContain('aria-label="Next project"');
    expect(html).toContain('Front · press Flip or tap the card');
    expect(html).toContain(`<h3>${published[0].title}</h3>`);
  });

  it('gives every grid card a quick look button and mounts a closed sheet', () => {
    const html = render('?layout=grid');
    expect(html.match(/class="card__look"/g)).toHaveLength(published.length);
    expect(html).toContain(`aria-label="Quick look: ${published[0].title}"`);
    expect(html).toMatch(/<dialog class="sheet" aria-labelledby="look-title">/);
    expect(html).not.toContain('id="look-title"');
  });

  it('fills the sheet from the snapshot for the chosen project', () => {
    const project = published.find((row) => row.highlights.length) ?? published[0];
    const item: WorksItem = {
      project,
      number: '01',
      href: `/projects/${project.slug}/`,
      category: 'Game',
      categorySlug: 'game',
      year: '2025',
      role: 'Developer',
      tags: [],
    };
    const text = { action: 'Open the project', view: 'View', soon: 'Coming soon', roleLabel: 'Role' };
    const html = renderToStaticMarkup(<WorksSheet item={item} text={text} closeLabel="Close" onClose={() => {}} />);
    expect(html).toContain(`<h2 id="look-title">${project.title}</h2>`);
    expect(html).toContain(`href="/projects/${project.slug}/"`);
    expect(html).toContain('aria-label="Close"');
    expect(html).toContain('Role: Developer');
    if (project.highlights.length) expect(html).toContain(`<strong>${project.highlights[0].title}</strong>`);
  });
});
