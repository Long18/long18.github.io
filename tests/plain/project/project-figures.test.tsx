import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { ResolvedProjectMedia } from '../../../src/content/snapshot/group-project-page';
import type { Locale } from '../../../src/i18n';
import { t } from '../../../src/i18n';
import { ProjectBlockGallery } from '../../../src/plain/project/blocks/project-block-gallery';
import { ProjectFigure } from '../../../src/plain/project/blocks/project-figure';
import { createFigureCounter } from '../../../src/plain/project/project-figure-counter';

const locales = ['en', 'vi'] as const;

function mediaFixture(overrides: Partial<ResolvedProjectMedia>): ResolvedProjectMedia {
  return {
    id: 'med-1',
    project_id: 'p',
    slot: 'block',
    block_id: 'blk',
    kind: 'image',
    path: '/assets/still.png',
    url: null,
    poster_path: null,
    playback: null,
    alt: 'Alt text',
    caption: 'Caption',
    width: 800,
    height: 500,
    speed: 'auto',
    sort: 1,
    asset_path: '/assets/still.png',
    ...overrides,
  };
}

describe.each(locales)('project figure media kinds (%s)', (locale) => {
  const cases = [
    { kind: 'image' as const, needle: 'loading="lazy"' },
    { kind: 'animation' as const, needle: 'data-gif=' },
    { kind: 'video' as const, playback: 'loop' as const, needle: 'data-loop=""' },
    {
      kind: 'video' as const,
      playback: 'controls' as const,
      needle: 'data-embed=',
    },
    { kind: 'embed' as const, url: 'https://host.example/v', needle: 'data-embed="https://host.example/v"' },
  ];

  it.each(cases)('renders $kind', (item) => {
    const media = mediaFixture({
      kind: item.kind,
      playback: 'playback' in item ? item.playback : null,
      url: 'url' in item ? item.url! : null,
      poster_path: item.kind === 'embed' ? '/poster.jpg' : '/poster.jpg',
      path: item.kind === 'embed' ? null : '/clip.mp4',
      asset_path: item.kind === 'embed' ? 'https://host.example/v' : '/clip.mp4',
    });
    const html = renderToString(
      <ProjectFigure locale={locale} media={media} number={1} />,
    );
    expect(html).toContain(item.needle);
    expect(html).toContain(t(locale, 'plain.project.figure').replace('{n}', '01'));
    expect(html).not.toMatch(/\shidden(=|\s)/);
  });
});

describe.each(locales)('gallery arrangements (%s)', (locale: Locale) => {
  const arrangements = ['collage', 'row', 'columns', 'carousel'] as const;

  it.each(arrangements)('renders %s without hiding content', (arrangement) => {
    const media = [1, 2, 3].map((n) =>
      mediaFixture({ id: `med-${n}`, sort: n, caption: `Cap ${n}` }),
    );
    const block = {
      id: 'blk-g',
      section_id: 'sec',
      kind: 'gallery' as const,
      heading: '',
      body: '',
      items: [],
      width: null,
      arrangement,
      motion: 'drift' as const,
      sort: 1,
      media,
    };
    const counter = createFigureCounter();
    const html = renderToString(
      <ProjectBlockGallery locale={locale} block={block} counter={counter} />,
    );
    if (arrangement === 'carousel') {
      expect(html).toContain('data-carousel=""');
      expect(html).toContain('data-carousel-count=""');
    } else {
      expect(html).toContain(`project-page__gallery--${arrangement}`);
    }
    expect(html).toContain('Cap 1');
    expect(html).not.toContain(' hidden');
  });
});