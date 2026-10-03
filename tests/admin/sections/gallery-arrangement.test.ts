import { describe, expect, it } from 'vitest';

import {
  arrangementFitsCount,
  galleryArrangementsForCount,
  reconcileGalleryArrangement,
} from '../../../src/admin/sections/gallery-arrangement';

describe('galleryArrangementsForCount', () => {
  it('offers collage only for two items', () => {
    expect(galleryArrangementsForCount(2)).toEqual({
      offered: ['collage'],
      preselected: 'collage',
    });
  });

  it('offers collage and row for three items', () => {
    expect(galleryArrangementsForCount(3)).toEqual({
      offered: ['collage', 'row'],
      preselected: 'collage',
    });
  });

  it('preselects row for four items', () => {
    const { offered, preselected } = galleryArrangementsForCount(4);
    expect(offered).toEqual(['row', 'columns']);
    expect(preselected).toBe('row');
  });

  it('preselects columns for five or six items', () => {
    expect(galleryArrangementsForCount(5).preselected).toBe('columns');
    expect(galleryArrangementsForCount(6).preselected).toBe('columns');
  });

  it('preselects carousel for seven or more', () => {
    expect(galleryArrangementsForCount(7).preselected).toBe('carousel');
    expect(galleryArrangementsForCount(12).offered).toEqual(['carousel']);
  });
});

describe('arrangementFitsCount', () => {
  it('matches spec ranges', () => {
    expect(arrangementFitsCount('collage', 2)).toBe(true);
    expect(arrangementFitsCount('collage', 4)).toBe(false);
    expect(arrangementFitsCount('row', 4)).toBe(true);
    expect(arrangementFitsCount('columns', 6)).toBe(true);
    expect(arrangementFitsCount('carousel', 4)).toBe(false);
    expect(arrangementFitsCount('carousel', 8)).toBe(true);
  });
});

describe('reconcileGalleryArrangement', () => {
  it('keeps a valid arrangement', () => {
    expect(reconcileGalleryArrangement(3, 'row')).toEqual({
      arrangement: 'row',
      switched: false,
    });
  });

  it('switches when count leaves the arrangement range', () => {
    expect(reconcileGalleryArrangement(4, 'collage')).toEqual({
      arrangement: 'row',
      switched: true,
    });
  });

  it('uses preselected when arrangement is null', () => {
    expect(reconcileGalleryArrangement(2, null)).toEqual({
      arrangement: 'collage',
      switched: false,
    });
  });
});