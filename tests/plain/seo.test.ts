import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import {
  faqJsonLd,
  personJsonLd,
  projectJsonLd,
} from '../../src/plain/seo/json-ld';
import { llmsTxt } from '../../src/plain/seo/llms-txt';
import { robotsTxt } from '../../src/plain/seo/robots-txt';
import { og, pageOpenGraph } from '../../src/plain/seo/open-graph';
import { SITE_ORIGIN } from '../../src/plain/seo/site-origin';
import { sitemapXmlForPages } from '../../src/plain/seo/sitemap-xml';
import { alternatePath, listPages } from '../../src/plain/plain-page-list';

describe('plain seo', () => {
  const snapshotEn = buildSnapshot(snapshotFixture, 'en');

  it('personJsonLd matches schema.org Person', () => {
    const data = personJsonLd(snapshotEn);
    expect(data['@type']).toBe('Person');
    expect(data.name).toBe(snapshotEn.profile.display_name);
    expect(data.jobTitle).toBe(snapshotEn.profile.role);
    expect(data.url).toBe(SITE_ORIGIN);
  });

  it('projectJsonLd uses CreativeWork for non-game categories', () => {
    const project = snapshotEn.projects.find((p) => p.slug === 'live-app');
    expect(project).toBeDefined();
    const data = projectJsonLd(project!, snapshotEn, `${SITE_ORIGIN}/projects/live-app/`);
    expect(data['@type']).toBe('CreativeWork');
    expect(data.name).toBe('Live App');
  });

  it('projectJsonLd uses VideoGame when category slug is game', () => {
    const project = snapshotEn.projects.find((p) => p.slug === 'live-app')!;
    const gameSnapshot = {
      ...snapshotEn,
      categories: [
        ...snapshotEn.categories,
        { id: 'cat-game', slug: 'game', label: 'Games', sort: 0, published: true },
      ],
      projects: [{ ...project, category_id: 'cat-game' }],
    };
    const data = projectJsonLd(
      gameSnapshot.projects[0]!,
      gameSnapshot,
      `${SITE_ORIGIN}/projects/live-app/`,
    );
    expect(data['@type']).toBe('VideoGame');
  });

  it('faqJsonLd encodes questions and answers', () => {
    const data = faqJsonLd([{ question: 'Q?', answer: 'A.' }]);
    expect(data['@type']).toBe('FAQPage');
    const entity = data.mainEntity[0] as {
      name: string;
      acceptedAnswer: { text: string };
    };
    expect(entity.name).toBe('Q?');
    expect(entity.acceptedAnswer.text).toBe('A.');
  });

  it('sitemapXml includes hreflang alternates for each page', () => {
    const pages = listPages(snapshotEn);
    const xml = sitemapXmlForPages(pages, SITE_ORIGIN, alternatePath);
    expect(xml).toContain('xmlns:xhtml');
    expect(xml).toContain(`<loc>${SITE_ORIGIN}/</loc>`);
    expect(xml).toContain('hreflang="en"');
    expect(xml).toContain('hreflang="vi"');
    expect(xml).toContain('hreflang="x-default"');
  });

  it('robotsTxt disallows admin and archive', () => {
    const text = robotsTxt();
    expect(text).toContain('Disallow: /admin');
    expect(text).toContain('Disallow: /archive');
    expect(text).toContain(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`);
  });

  it('pageOpenGraph includes absolute og:image from og.image', () => {
    const meta = pageOpenGraph(
      { routeId: 'home', path: '/', locale: 'en' },
      'Title',
      'Desc',
      snapshotEn.profile.display_name,
    );
    expect(meta.image).toBe(`${SITE_ORIGIN}${og.image}`);
    expect(meta.imageAlt).toBe(snapshotEn.profile.display_name);
  });

  it('llmsTxt lists who and main page links', () => {
    const text = llmsTxt(snapshotEn);
    expect(text).toContain(`# ${snapshotEn.profile.display_name}`);
    expect(text).toContain(`${SITE_ORIGIN}/about/`);
    expect(text).toContain(`${SITE_ORIGIN}/projects/`);
  });
});