import { describe, expect, it } from 'vitest';

import {
  decodeStageContentId,
  encodeStageContentId,
  groupStageContentRows,
  isSiteTextKeyUnique,
  nextSortForStage,
  parseStoryTab,
  refRecordLabel,
  swapNeighborSort,
} from '../../../src/admin/story/story-helpers';
import type { StageContentRow } from '../../../src/content/schema';

describe('story helpers', () => {
  it('parses tab search param', () => {
    expect(parseStoryTab(null)).toBe('site-text');
    expect(parseStoryTab('stage-content')).toBe('stage-content');
    expect(parseStoryTab('other')).toBe('site-text');
  });

  it('checks unique site text keys', () => {
    expect(isSiteTextKeyUnique('new', ['a', 'b'])).toBe(true);
    expect(isSiteTextKeyUnique('a', ['a', 'b'])).toBe(false);
    expect(isSiteTextKeyUnique('a', ['a', 'b'], 'a')).toBe(true);
  });

  it('encodes and decodes stage content ids', () => {
    const key = {
      stage_id: 'player',
      slot: 'hero',
      ref_table: 'project',
      ref_id: 'p1',
    };
    const id = encodeStageContentId(key);
    expect(decodeStageContentId(id)).toEqual(key);
  });

  it('groups rows by stage and sorts', () => {
    const rows: StageContentRow[] = [
      { stage_id: 'player', slot: 'a', ref_table: 'skill', ref_id: '1', sort: 2 },
      { stage_id: 'player', slot: 'b', ref_table: 'skill', ref_id: '2', sort: 1 },
    ];
    const grouped = groupStageContentRows(rows);
    expect(grouped.get('player')?.map((r) => r.sort)).toEqual([1, 2]);
  });

  it('swaps neighbor sort values', () => {
    const rows: StageContentRow[] = [
      { stage_id: 'player', slot: 'a', ref_table: 'skill', ref_id: '1', sort: 0 },
      { stage_id: 'player', slot: 'b', ref_table: 'skill', ref_id: '2', sort: 1 },
    ];
    const swapped = swapNeighborSort(rows, encodeStageContentId(rows[1]!), 'up');
    expect(swapped?.map((r) => r.sort)).toEqual([1, 0]);
  });

  it('computes next sort index', () => {
    const rows: StageContentRow[] = [
      { stage_id: 'player', slot: 'a', ref_table: 'skill', ref_id: '1', sort: 3 },
    ];
    expect(nextSortForStage(rows, 'player')).toBe(4);
    expect(nextSortForStage([], 'player')).toBe(0);
  });

  it('labels ref records by table', () => {
    expect(refRecordLabel('skill', { id: 's1', name: 'TypeScript' })).toBe('TypeScript');
    expect(refRecordLabel('project', { id: 'p1', title: { en: 'Fair Pay' } })).toBe('Fair Pay');
  });
});