import { describe, expect, it } from 'vitest';

import { figureShape, galleryFigureSpeed, galleryMoments } from '../../src/plain/project/media-steps';

describe('galleryFigureSpeed', () => {
  it('uses the arrangement preset when the image is set to auto', () => {
    expect(galleryFigureSpeed('collage', 0, 'auto', 'drift')).toBe('counter');
    expect(galleryFigureSpeed('collage', 1, 'auto', 'drift')).toBe('fast');
    expect(galleryFigureSpeed('row', 0, 'auto', 'drift')).toBe('slow');
    expect(galleryFigureSpeed('row', 1, 'auto', 'drift')).toBe('fast');
    expect(galleryFigureSpeed('columns', 1, 'auto', 'drift')).toBe('medium');
  });

  it('splits a long gallery into the prototype moments', () => {
    expect(galleryMoments(3, 'collage')).toEqual([{ arrangement: 'collage', count: 3 }]);
    expect(galleryMoments(6, 'carousel')).toEqual([{ arrangement: 'columns', count: 6 }]);
    expect(galleryMoments(15, 'carousel').map((moment) => `${moment.arrangement}:${moment.count}`)).toEqual([
      'collage:3',
      'single:1',
      'row:4',
      'columns:6',
      'single:1',
    ]);
    expect(galleryMoments(24, null).map((moment) => moment.arrangement)).toEqual([
      'collage',
      'single',
      'row',
      'columns',
      'single',
      'collage',
      'columns',
    ]);
    expect(galleryMoments(7, 'carousel').reduce((sum, moment) => sum + moment.count, 0)).toBe(7);
  });

  it('never lays a gallery out as a sideways strip', () => {
    for (let count = 1; count <= 30; count += 1) {
      const moments = galleryMoments(count, 'carousel');
      expect(moments.every((moment) => moment.arrangement !== ('carousel' as string))).toBe(true);
      expect(moments.reduce((sum, moment) => sum + moment.count, 0)).toBe(count);
    }
  });

  it('lets a lone feature image drift slowly, as the prototype bleed figure', () => {
    expect(galleryFigureSpeed('single', 0, 'auto', 'drift')).toBe('slow');
  });

  it('keeps a chosen speed, and holds a still block', () => {
    expect(galleryFigureSpeed('row', 0, 'fast', 'drift')).toBe('fast');
    expect(galleryFigureSpeed('row', 1, 'auto', 'none')).toBe('still');
  });
});

describe('figureShape', () => {
  it('gives a landscape image its own shape, within 4:3 and 21:9', () => {
    expect(figureShape(1920, 1080, { block: false, drifts: true })).toEqual({ bleed: false, tall: false, aspect: '1920 / 1080' });
    expect(figureShape(800, 780, { block: false, drifts: true }).aspect).toBeUndefined();
    expect(figureShape(3000, 1000, { block: false, drifts: false }).aspect).toBe('21 / 9');
    expect(figureShape(1100, 1000, { block: false, drifts: false }).aspect).toBeUndefined();
  });

  it('lets only a landscape image bleed; a lone tall image stands centred at its own shape', () => {
    expect(figureShape(1920, 1080, { block: true, drifts: true })).toEqual({ bleed: true, tall: false, aspect: '1920 / 1080' });
    expect(figureShape(1080, 1920, { block: true, drifts: true })).toEqual({ bleed: false, tall: true, aspect: '1080 / 1920' });
  });

  it('keeps the old frame when the size is unknown', () => {
    expect(figureShape(null, null, { block: true, drifts: true })).toEqual({ bleed: true, tall: false, aspect: undefined });
  });
});
