import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { stageCopy } from '../../src/content/stage-copy';
import { shippedProjects } from '../../src/engine/stages/shipped/shipped-projects';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages, type PlainRouteId } from '../../src/plain/plain-page-list';
import type { ContentSnapshot } from '../../src/content/snapshot/snapshot-types';

function render(routeId: PlainRouteId, locale: 'en' | 'vi', snapshot: ContentSnapshot = loadSnapshot(locale)) {
  const page = listPages(snapshot).find((p) => p.routeId === routeId && p.locale === locale)!;
  return { html: renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />), snapshot };
}

describe('About and Earlier versions are dark scenes of the experience (D53)', () => {
  for (const [routeId, current] of [['about', '/about/'], ['versions', '/versions/']] as const) {
    it(`${routeId}: the HUD (back, language, dock and menu) over a zero page, prerendered without a router`, () => {
      const { html, snapshot } = render(routeId, 'en');
      expect(html).toContain('class="hud plain-hud" data-state="running"');
      expect(html).toMatch(/class="hud-pill ink-pill plain-hud__back" href="\/">.*Experience<\/a>/);
      expect(html).toContain(`href="/vi${current}"`);
      expect(html).toContain(`href="mailto:${snapshot.profile.email}"`);
      expect(html).toContain(`<a href="${current}" aria-current="page">`);
      expect(html).toContain('href="/about/#resume"');
      expect(html.indexOf('plain-hud')).toBeLessThan(html.indexOf('<main'));
    });
  }

  it('keeps the Vietnamese links under /vi/', () => {
    const { html } = render('about', 'vi');
    expect(html).toContain('<a href="/vi/about/" aria-current="page">');
    expect(html).toContain('href="/vi/about/#resume"');
    expect(html).toContain('href="/about/"');
  });
});

describe('About as the player screen', () => {
  const snapshot = buildSnapshot(
    {
      ...snapshotFixture,
      skill: [
        { id: 's1', name: 'Unity', group: 'engine', icon: null, icon_path: null, mark: null, featured: true, sort: 1 },
        { id: 's2', name: 'Teamwork', group: 'soft', icon: null, icon_path: null, mark: null, featured: false, sort: 2 },
      ],
    },
    'en',
  );

  it('puts brand-marked skills on the inner ring and the rest outside, each named', () => {
    const { html } = render('about', 'en', snapshot);
    expect(html).toMatch(/orbit__ring--0[^]*<path d="[Mm][^"]+"[^]*Unity/);
    expect(html).toMatch(/orbit__ring--1[^]*orbit__letters[^>]*>Te<[^]*Teamwork/);
  });

  it('opens the quest log at #resume with each role, its period and its stack', () => {
    const { html } = render('about', 'en', snapshot);
    const row = snapshot.experience[0]!;
    expect(html).toContain('id="resume"');
    expect(html).toContain(`<h3 class="quest__role">${row.role}</h3>`);
    expect(html).toMatch(/class="label quest__period">[A-Z][a-z]{2} \d{4} — /);
    for (const tech of row.tech) expect(html).toContain(`<li>${tech}</li>`);
  });

  for (const locale of ['en', 'vi'] as const) {
    it(`shows the shipped stage's projects as cards with its own copy, and no number tiles (${locale})`, () => {
      const base0 = loadSnapshot(locale);
      const ids = base0.projects.slice(0, 2).map((project) => project.id);
      const featured = {
        ...base0,
        stageContent: ids.map((id, i) => ({ stage_id: 'shipped', slot: 'featured', ref_table: 'project', ref_id: id, sort: i + 1 })),
      } as ContentSnapshot;
      const { html, snapshot: data } = render('about', locale, featured);
      const copy = stageCopy(data, locale, 'shipped');
      const projects = shippedProjects(data);
      const base = locale === 'vi' ? '/vi/projects/' : '/projects/';
      expect(projects.length).toBeGreaterThan(0);
      expect(html).toContain(`>${copy.headline}</h2>`);
      projects.forEach((project, i) => {
        expect(html).toContain(`<a class="shelf__card" href="${base}${project.slug}/">`);
        expect(html).toContain(copy[`card-${i + 1}-summary`] || project.summary);
      });
      expect(html).not.toContain('class="stats"');
    });
  }

  it('leaves the shelf out while the shipped stage features nothing', () => {
    const { html } = render('about', 'en', { ...loadSnapshot('en'), stageContent: [] } as ContentSnapshot);
    expect(html).not.toContain('class="shelf"');
  });
});
