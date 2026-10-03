import { describe, expect, it } from 'vitest';

import type { ProjectMediaRow } from '../../../src/content/schema';
import { mediaFieldValidation } from '../../../src/admin/media/media-field-validation';

const baseRow = (over: Partial<ProjectMediaRow> = {}): ProjectMediaRow => ({
  id: 'm1',
  project_id: 'p1',
  slot: 'cover',
  block_id: null,
  kind: 'image',
  path: 'p1/cover/x.png',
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

describe('mediaFieldValidation', () => {
  it('requires English alt', () => {
    const v = mediaFieldValidation(baseRow({ alt: { en: '' } }));
    expect(v.altEn).toBe('error');
  });

  it('marks missing Vietnamese', () => {
    const v = mediaFieldValidation(baseRow({ alt: { en: 'x' } }));
    expect(v.altVi).toBe('missing');
  });

  it('requires poster for video', () => {
    const v = mediaFieldValidation(
      baseRow({ kind: 'video', path: 'p1/cover/x.mp4', poster_path: null }),
    );
    expect(v.poster).toBe('error');
  });

  it('requires playback for video', () => {
    const v = mediaFieldValidation(
      baseRow({
        kind: 'video',
        path: 'p1/cover/x.mp4',
        poster_path: 'p1/cover/x-poster.jpg',
        playback: null,
      }),
    );
    expect(v.playback).toBe('error');
  });

  it('requires allowed embed url', () => {
    const v = mediaFieldValidation(
      baseRow({
        kind: 'embed',
        path: null,
        url: 'https://evil.example/v',
      }),
    );
    expect(v.embedHost).toBe('error');
  });
});