import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { projectLinksSchema } from '../../src/content/schema/project';
import type { ContentSnapshot } from '../../src/content/snapshot/snapshot-types';
import { PlainDocument } from '../../src/plain/plain-document';
import { listPages } from '../../src/plain/plain-page-list';
import { embedUrl, readGameEvent } from '../../src/plain/project/game-events';

import { plainSnapshot } from './plain-snapshot';

describe('game player messages', () => {
  it('reads only the game shell messages and clamps progress', () => {
    expect(readGameEvent({ source: 'long18-game', type: 'progress', value: 0.42 })).toEqual({ type: 'progress', value: 0.42 });
    expect(readGameEvent({ source: 'long18-game', type: 'progress', value: 3 })).toEqual({ type: 'progress', value: 1 });
    expect(readGameEvent({ source: 'long18-game', type: 'ready' })).toEqual({ type: 'ready' });
    expect(readGameEvent({ source: 'long18-game', type: 'error', value: 'x' })).toEqual({ type: 'error' });
    expect(readGameEvent({ source: 'long18-game', type: 'close' })).toEqual({ type: 'close' });
    expect(readGameEvent({ source: 'other', type: 'ready' })).toBeNull();
    expect(readGameEvent({ source: 'long18-game', type: 'progress', value: Number.NaN })).toBeNull();
    expect(readGameEvent('ready')).toBeNull();
  });

  it('opens the game page embedded and in the page language', () => {
    expect(embedUrl('/Games/ToiletTapTap/index.html', 'vi')).toBe('/Games/ToiletTapTap/index.html?embed=1&lang=vi');
    expect(embedUrl('/g/?a=1', 'en')).toBe('/g/?a=1&embed=1&lang=en');
  });

  it('reads rows saved before the play link existed', () => {
    expect(projectLinksSchema.parse({ store: null, appStore: null, site: null, source: null, video: null }).play).toBeNull();
  });
});

describe('project page play link', () => {
  const base = plainSnapshot('en');
  const target = base.projects.find((row) => row.published)!;
  const snapshot: ContentSnapshot = {
    ...base,
    projects: base.projects.map((row) =>
      row.id === target.id ? { ...row, links: { ...row.links, play: '/Games/ToiletTapTap/index.html' } } : row,
    ),
  };
  const page = listPages(snapshot).find((row) => row.path === `/projects/${target.slug}/`)!;

  it('leads with a Play link that works without JavaScript', () => {
    const html = renderToStaticMarkup(<PlainDocument page={page} snapshot={snapshot} />);
    expect(html).toMatch(/<a class="pill pill--solid" href="\/Games\/ToiletTapTap\/index.html" data-play="">Play in the browser/);
    expect(html).toContain('class="game"');
  });

  it('has no Play link or player when the project has no web build', () => {
    const plain = base.projects.find((row) => row.published && !row.links.play)!;
    const other = listPages(base).find((row) => row.path === `/projects/${plain.slug}/`)!;
    const html = renderToStaticMarkup(<PlainDocument page={other} snapshot={base} />);
    expect(html).not.toContain('data-play');
    expect(html).not.toContain('class="game"');
  });
});
