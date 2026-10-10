import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages } from '../../src/plain/plain-page-list';
import { parseWorksQuery, worksHref } from '../../src/plain/works/works-query';

const snapshot = loadSnapshot('en');
const published = snapshot.projects.filter((project) => project.published);
const pages = listPages(snapshot);
const indexPage = pages.find((page) => page.path === '/projects/')!;
const render = (search?: string) =>
  renderToStaticMarkup(<PlainDocument page={indexPage} snapshot={snapshot} search={search} />);

describe('plain works index', () => {
  it('lists every published project in the showcase with an All chip count by default', () => {
    const html = render();
    expect(html.match(/<article class="show"/g)).toHaveLength(published.length);
    expect(html).toContain(`<span class="pill__count">${published.length}</span>`);
    expect(html).toContain('href="/projects/?layout=grid"');
    expect(html).toContain(`${published.length} projects`);
    const withHighlights = published.find((project) => project.highlights.length)!;
    expect(html).toContain(`<strong>${withHighlights.highlights[0].title}</strong>`);
  });

  it('filters by ?cat= and keeps the layout in chip links', () => {
    const category = snapshot.categories.find((row) =>
      published.some((project) => project.category_id === row.id),
    )!;
    const count = published.filter((project) => project.category_id === category.id).length;
    const html = render(`?layout=deck&cat=${category.slug}`);
    expect(html.match(/<article class="deck__card"/g)).toHaveLength(count);
    expect(html).toContain(`href="/projects/?layout=deck&amp;cat=${category.slug}" aria-current="page"`);
  });

  it('renders the grid with numbered cards and a Coming soon poster when a project has no cover', () => {
    const html = render('?layout=grid');
    expect(html.match(/<article class="card ink-card"/g)).toHaveLength(published.length);
    expect(html).toContain('<span class="badge ink-card label">01</span>');
    if (published.some((project) => !project.cover && !project.hero)) {
      expect(html).toContain('<div class="poster-soon label">Coming soon</div>');
    }
  });

  it('falls back to defaults for unknown query values', () => {
    expect(parseWorksQuery('?layout=bogus')).toEqual({ layout: 'showcase', cat: null });
    expect(worksHref('/vi/projects/', { layout: 'showcase', cat: null })).toBe('/vi/projects/');
    expect(render('?cat=nope').match(/<article class="show"/g)).toHaveLength(published.length);
  });
});

describe('plain project page', () => {
  it('renders the hero, summary and section text from the snapshot', () => {
    const project = published.find((row) => row.sections.some((s) => s.blocks.some((b) => b.body)))!;
    const page = pages.find((row) => row.path === `/projects/${project.slug}/`)!;
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />);
    expect(html).toContain(`<h1>${project.title}</h1>`);
    for (const section of project.sections) expect(html).toContain(`id="${section.slug}"`);
    const body = project.sections.flatMap((s) => s.blocks).find((b) => b.body)!.body;
    expect(html).toContain(renderToStaticMarkup(<p>{body}</p>));
    if (project.hero?.asset_path ?? project.cover?.asset_path) expect(html).toContain('project__hero');
    for (const section of project.sections) expect(html).toContain(`href="#${section.slug}"`);
  });

  it('shows highlight cards even when the project also has sections', () => {
    const project = published.find((row) => row.sections.length > 0 && row.highlights.length > 0)!;
    const page = pages.find((row) => row.path === `/projects/${project.slug}/`)!;
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />);
    expect(html).toContain('id="highlights"');
    expect(html).toContain(`<strong>${project.highlights[0].title}</strong>`);
    expect(html).toContain(`id="${project.sections[0].slug}"`);
  });

  it('shows facts, store links and the next project', () => {
    const index = published.findIndex((row) => row.links.store?.includes('play.google.com') && row.team_size);
    const project = published[index];
    const next = published[(index + 1) % published.length];
    const page = pages.find((row) => row.path === `/projects/${project.slug}/`)!;
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />);
    expect(html).toContain(`href="${project.links.store}"`);
    expect(html).toContain('Google Play');
    expect(html).toContain('<dt>Engine</dt>');
    expect(html).toContain(`<dd>${project.engine}</dd>`);
    expect(html).toContain('<dt>Team</dt>');
    expect(html).toContain(`href="/projects/${next.slug}/"`);
    expect(html).toContain(`<span class="next__name">${next.title}</span>`);
  });

  it('falls back to The story and Coming soon when a project has no sections, highlights, or role', () => {
    const source = published[0];
    const bareSnapshot = {
      ...snapshot,
      projects: snapshot.projects.map((row) =>
        row.slug === source.slug ? { ...row, sections: [], highlights: [], role: '' } : row,
      ),
    };
    const page = pages.find((row) => row.path === `/projects/${source.slug}/`)!;
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={bareSnapshot} />);
    expect(html).toContain('id="story"');
    expect(html).toContain('The story');
    expect(html).toContain('<p class="soon">Coming soon</p>');
  });

  it('uses the role as the story when a project has no sections or highlights', () => {
    const source = published.find((row) => row.role)!;
    const bare = {
      ...snapshot,
      projects: snapshot.projects.map((row) =>
        row.slug === source.slug ? { ...row, sections: [], highlights: [] } : row,
      ),
    };
    const page = pages.find((row) => row.path === `/projects/${source.slug}/`)!;
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={bare} />);
    expect(html).toContain(source.role);
    expect(html).not.toContain('<p class="soon">Coming soon</p>');
  });

  it('uses the existing highlights as the story when a project has no sections', () => {
    const source = published.find((row) => row.highlights.length > 0)!;
    const bare = {
      ...snapshot,
      projects: snapshot.projects.map((row) => (row.slug === source.slug ? { ...row, sections: [] } : row)),
    };
    const page = pages.find((row) => row.path === `/projects/${source.slug}/`)!;
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={bare} />);
    expect(html).toContain(`<strong>${source.highlights[0].title}</strong>`);
    expect(html).not.toContain('<p class="soon">Coming soon</p>');
  });

  it('renders stats figures and block video from the snapshot', () => {
    const withStats = published.find((row) =>
      row.sections.some((section) => section.blocks.some((block) => block.kind === 'stats')),
    )!;
    const figure = withStats.sections
      .flatMap((section) => section.blocks)
      .find((block) => block.kind === 'stats')!
      .items.find((item) => 'figure' in item)!;
    const statsPage = pages.find((row) => row.path === `/projects/${withStats.slug}/`)!;
    const statsHtml = renderToStaticMarkup(<PlainDocument page={statsPage} snapshot={snapshot} />);
    expect(statsHtml).toContain(figure.figure);

    const withVideo = published.find((row) =>
      row.sections.some((section) =>
        section.blocks.some((block) => block.media.some((media) => media.kind === 'video' && media.asset_path)),
      ),
    )!;
    const video = withVideo.sections
      .flatMap((section) => section.blocks)
      .flatMap((block) => block.media)
      .find((media) => media.kind === 'video' && media.asset_path)!;
    const videoPage = pages.find((row) => row.path === `/projects/${withVideo.slug}/`)!;
    const videoHtml = renderToStaticMarkup(<PlainDocument page={videoPage} snapshot={snapshot} />);
    expect(videoHtml).toContain(`src="${video.asset_path}"`);
  });

  it('serves Vietnamese copy under /vi/', () => {
    const vi = loadSnapshot('vi');
    const page = listPages(vi).find((row) => row.path === '/vi/projects/')!;
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={vi} />);
    expect(html).toContain(`href="/vi/projects/${published[0].slug}/"`);
  });
});
