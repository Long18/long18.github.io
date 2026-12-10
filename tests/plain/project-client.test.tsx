import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import type { ResolvedProjectBlock, ResolvedProjectMedia } from '../../src/content/snapshot/group-project-page';
import type { ContentSnapshot } from '../../src/content/snapshot/snapshot-types';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages } from '../../src/plain/plain-page-list';
import { ProjectFigure } from '../../src/plain/project/project-figure';
import { isVideoFile, nearestSlide, viewKind, viewerCount, wrapIndex } from '../../src/plain/project/media-steps';

import { plainSnapshot } from './plain-snapshot';

const base = plainSnapshot('en');
const project = base.projects.find((row) => row.published && row.sections.length)!;
const images = base.projects
  .flatMap((row) => row.sections.flatMap((s) => s.blocks.flatMap((b) => b.media)))
  .filter((row) => row.kind === 'image' && row.asset_path)
  .slice(0, 3);

const media = (over: Partial<ResolvedProjectMedia>): ResolvedProjectMedia => ({ ...images[0], ...over });
const block = (over: Partial<ResolvedProjectBlock>): ResolvedProjectBlock => ({
  ...project.sections[0].blocks[0],
  heading: '',
  body: '',
  items: [],
  width: null,
  arrangement: null,
  ...over,
});

const loop = media({ id: 'm-loop', kind: 'video', playback: 'loop', asset_path: '/m/loop.mp4', poster_path: '/m/loop.jpg', caption: 'A loop' });
const embed = media({ id: 'm-embed', kind: 'embed', asset_path: '/m/walk.mp4', poster_path: '/m/walk.jpg', caption: 'The walkthrough' });
const extra: ResolvedProjectBlock[] = [
  block({ id: 'b-carousel', kind: 'gallery', arrangement: 'carousel', media: images }),
  block({ id: 'b-loop', kind: 'media', media: [loop] }),
  block({ id: 'b-embed', kind: 'embed', media: [embed] }),
];
const snapshot: ContentSnapshot = {
  ...base,
  projects: base.projects.map((row) =>
    row.id === project.id
      ? { ...row, sections: row.sections.map((s, i) => (i === 0 ? { ...s, blocks: [...s.blocks, ...extra] } : s)) }
      : row,
  ),
};
const page = listPages(snapshot).find((row) => row.path === `/projects/${project.slug}/`)!;
const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />);

describe('project page client features', () => {
  it('renders the section rail with one link per section', () => {
    const rail = html.slice(html.indexOf('<ol class="rail"'));
    for (const section of project.sections) expect(rail).toContain(`href="#${section.slug}"`);
  });

  it('gives a loop a deferred source and a Play button with an icon, not a glyph', () => {
    expect(html).toContain('data-loop="" data-src="/m/loop.mp4"');
    expect(html).not.toMatch(/<video[^>]*data-loop[^>]*\ssrc=/);
    const button = html.match(/<button class="playpause ink-pill"[^>]*>(.*?)<\/button>/)!;
    expect(button[0]).toContain('aria-label="Play"');
    expect(button[1]).toContain('<svg');
    expect(button[1]).not.toMatch(/[▶❚]/);
  });

  it('shows an embed as a poster and a button until pressed', () => {
    expect(html).toContain('<img class="ink-photo" src="/m/walk.jpg" alt=""');
    expect(html).toMatch(/<button class="embed__play" type="button">.*The walkthrough<\/span><\/button>/);
    expect(html).not.toMatch(/<(video|iframe)[^>]*\ssrc="\/m\/walk\.mp4"/);
  });

  it('lays a stored carousel out as a gallery, never a sideways strip', () => {
    expect(html).not.toContain('data-carousel');
    expect(html).not.toContain('carousel__');
    for (const image of images) expect(html).toContain(`aria-label="View: ${image.caption || image.alt}"`);
  });

  it('lets every figure open the media viewer', () => {
    expect(html).toContain('<dialog class="viewer" aria-label="Media viewer">');
    expect(html).toContain('data-view-kind="video"');
    expect(html).toContain('data-view-kind="image"');
    expect(html).toContain(`aria-label="View: ${images[0].caption || images[0].alt}"`);
  });

  it('draws a figcaption only when Caption is set, never from Alt alone', () => {
    const withCaption = renderToStaticMarkup(
      <ProjectFigure media={media({ alt: 'Alt only backup', caption: 'Shown under the image' })} locale="en" />,
    );
    expect(withCaption).toContain('<figcaption class="caption">Shown under the image</figcaption>');
    expect(withCaption).not.toContain('Alt only backup</figcaption>');

    const altOnly = renderToStaticMarkup(
      <ProjectFigure media={media({ alt: 'Screen reader text', caption: '' })} locale="en" />,
    );
    expect(altOnly).not.toContain('<figcaption');
    expect(altOnly).toContain('alt="Screen reader text"');
  });

  it('keeps Works cards free of client controls', () => {
    const index = listPages(snapshot).find((row) => row.path === '/projects/')!;
    const works = renderToStaticMarkup(<PlainDocument page={index} snapshot={snapshot} />);
    expect(works).not.toContain('class="open"');
    expect(works).not.toContain('playpause');
  });
});

describe('media steps', () => {
  it('wraps indexes both ways', () => {
    expect(wrapIndex(-1, 3)).toBe(2);
    expect(wrapIndex(3, 3)).toBe(0);
  });

  it('formats the viewer counter', () => expect(viewerCount(0, 6)).toBe('01 / 06'));

  it('finds the slide nearest the track centre', () => {
    const slides = [0, 100, 200].map((left) => ({ left, width: 80 }));
    expect(nearestSlide(slides, 0, 100)).toBe(0);
    expect(nearestSlide(slides, 100, 100)).toBe(1);
    expect(nearestSlide(slides, 190, 100)).toBe(2);
  });

  it('maps media to viewer kinds', () => {
    expect(viewKind(loop)).toBe('video');
    expect(viewKind(media({ kind: 'video', playback: 'controls' }))).toBe('video-controls');
    expect(viewKind(media({ kind: 'animation' }))).toBe('gif');
    expect(viewKind(embed)).toBe('video-controls');
    expect(viewKind(media({ kind: 'embed', asset_path: 'https://www.youtube.com/embed/x' }))).toBeNull();
    expect(isVideoFile('/a.webm?v=1')).toBe(true);
  });
});
