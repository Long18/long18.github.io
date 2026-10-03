import { describe, expect, it } from 'vitest';

import type { ProjectBlockRow, ProjectMediaRow } from '../../../src/content/schema';
import {
  embedBlockFieldErrors,
  galleryBlockFieldErrors,
  isValidGallerySpeed,
  mediaBlockFieldErrors,
} from '../../../src/admin/sections/block-form-validation';

const media = (over: Partial<ProjectMediaRow> = {}): ProjectMediaRow => ({
  id: 'm1',
  project_id: 'p1',
  slot: 'block',
  block_id: 'b1',
  kind: 'image',
  path: 'p1/block/x.png',
  url: null,
  poster_path: null,
  playback: null,
  alt: { en: 'Alt' },
  caption: null,
  width: 100,
  height: 100,
  speed: 'auto',
  sort: 1,
  ...over,
});

const galleryBlock = (over: Partial<ProjectBlockRow> = {}): ProjectBlockRow => ({
  id: 'b1',
  section_id: 's1',
  kind: 'gallery',
  heading: null,
  body: null,
  items: [],
  width: null,
  arrangement: 'collage',
  motion: 'drift',
  sort: 1,
  ...over,
});

describe('isValidGallerySpeed', () => {
  it('allows auto and the five named speeds', () => {
    expect(isValidGallerySpeed('auto')).toBe(true);
    expect(isValidGallerySpeed('slow')).toBe(true);
    expect(isValidGallerySpeed('counter')).toBe(true);
  });
});

describe('embedBlockFieldErrors', () => {
  it('requires allowed host and English alt', () => {
    expect(
      embedBlockFieldErrors(
        media({
          kind: 'embed',
          path: null,
          url: 'https://www.youtube.com/watch?v=abc',
        }),
      ),
    ).toEqual([]);
    expect(
      embedBlockFieldErrors(
        media({ kind: 'embed', path: null, url: 'https://evil.example/v', alt: { en: 'x' } }),
      ),
    ).toContain('embedHost');
  });
});

describe('mediaBlockFieldErrors', () => {
  it('flags empty media and missing alt', () => {
    expect(mediaBlockFieldErrors(null)).toContain('mediaEmpty');
    expect(mediaBlockFieldErrors(media({ alt: { en: '' } }))).toContain('altEn');
  });
});

describe('galleryBlockFieldErrors', () => {
  it('requires two items and valid speeds', () => {
    expect(
      galleryBlockFieldErrors(galleryBlock(), [media({ sort: 1 }), media({ id: 'm2', sort: 2 })]),
    ).toEqual([]);
    expect(galleryBlockFieldErrors(galleryBlock(), [media()])).toContain('galleryCount');
    expect(
      galleryBlockFieldErrors(galleryBlock(), [
        media(),
        media({ id: 'm2', speed: 'still' as const }),
      ]),
    ).toEqual([]);
  });
});