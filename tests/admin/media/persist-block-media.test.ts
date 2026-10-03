import { describe, expect, it, vi } from 'vitest';

import type { ProjectBlockRow, ProjectMediaRow } from '../../../src/content/schema';
import { persistProjectBlockMedia } from '../../../src/admin/media/persist-block-media';

const block = (over: Partial<ProjectBlockRow> = {}): ProjectBlockRow => ({
  id: 'b1',
  section_id: 's1',
  kind: 'media',
  heading: null,
  body: null,
  items: [],
  width: 'full',
  arrangement: null,
  motion: 'drift',
  sort: 1,
  ...over,
});

const media = (over: Partial<ProjectMediaRow> = {}): ProjectMediaRow => ({
  id: 'm-old',
  project_id: 'p1',
  slot: 'block',
  block_id: 'b-deleted',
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

describe('persistProjectBlockMedia', () => {
  it('deletes block media when the block is removed', async () => {
    const deleteRow = vi.fn();
    const err = await persistProjectBlockMedia({
      client: {} as never,
      projectId: 'p1',
      draftBlocks: [],
      savedMedia: [media()],
      blockIdMap: new Map(),
      statesByBlockId: {},
      createRow: vi.fn(),
      updateRow: vi.fn(),
      deleteRow,
    });
    expect(err).toBeNull();
    expect(deleteRow).toHaveBeenCalledWith('m-old');
  });

  it('skips when client is missing on upload', async () => {
    const err = await persistProjectBlockMedia({
      client: null,
      projectId: 'p1',
      draftBlocks: [block()],
      savedMedia: [],
      blockIdMap: new Map([['b1', 'b1']]),
      statesByBlockId: {
        b1: [
          {
            row: media({ block_id: 'b1', path: null, url: null, id: 'draft-b1' }),
            pending: { file: { file: new File(['x'], 'a.png', { type: 'image/png' }) } },
            saved: null,
          },
        ],
      },
      createRow: vi.fn(),
      updateRow: vi.fn(),
      deleteRow: vi.fn(),
    });
    expect(err).toBe('Supabase client missing');
  });
});