import { describe, expect, it } from 'vitest';

import { dropTrashedMedia, mediaKey, readTrashedKeys } from '../../src/content/snapshot/drop-trashed-media';
import type { RawContentRows } from '../../src/content/snapshot/snapshot-types';

const URL = 'https://x.supabase.co/storage/v1/object/public/media/';

function rows(patch: Partial<RawContentRows>): RawContentRows {
  const empty = {} as RawContentRows;
  for (const t of ['profile', 'experience', 'education', 'skill', 'category', 'project', 'project_section',
    'project_block', 'project_media', 'stage_content', 'site_text', 'explore_map', 'explore_map_pins', 'xp_rule',
    'xp_level', 'game_setting'] as const) empty[t] = [];
  return { ...empty, ...patch };
}

describe('mediaKey', () => {
  it('reads keys like public.media_key', () => {
    expect(mediaKey(`${URL}portfolio/v4/a.png?t=1`)).toBe('portfolio/v4/a.png');
    expect(mediaKey('portfolio/v4/model.glb')).toBe('portfolio/v4/model.glb');
    expect(mediaKey('/assets/images/a.png')).toBeNull();
    expect(mediaKey('https://youtube.com/embed/x')).toBeNull();
    expect(mediaKey(null)).toBeNull();
  });
});

describe('dropTrashedMedia', () => {
  it('drops trashed project media and blanks single-file fields, leaving the rest', () => {
    const trashed = new Set(['portfolio/v4/gone.png', 'portfolio/v4/poster.png', 'portfolio/v4/me.png']);
    const out = dropTrashedMedia(
      rows({
        project_media: [
          { id: 'a', path: `${URL}portfolio/v4/gone.png`, poster_path: null },
          { id: 'b', path: `${URL}portfolio/v4/kept.mp4`, poster_path: `${URL}portfolio/v4/poster.png` },
        ],
        profile: [{ id: 'p', avatar_path: `${URL}portfolio/v4/me.png`, resume_path: `${URL}portfolio/v4/cv.pdf` }],
        skill: [{ id: 's', icon_path: '/icons/unity.svg' }],
      }),
      trashed,
    );
    expect(out.project_media).toEqual([{ id: 'b', path: `${URL}portfolio/v4/kept.mp4`, poster_path: null }]);
    expect(out.profile).toEqual([{ id: 'p', avatar_path: null, resume_path: `${URL}portfolio/v4/cv.pdf` }]);
    expect(out.skill).toEqual([{ id: 's', icon_path: '/icons/unity.svg' }]);
  });

  it('changes nothing when the trash is empty', () => {
    const input = rows({ project_media: [{ id: 'a', path: `${URL}x.png` }] });
    expect(dropTrashedMedia(input, new Set())).toBe(input);
  });
});

describe('readTrashedKeys', () => {
  it('reads past the 1000-row cut, and reads nothing before the function is deployed', async () => {
    const all = Array.from({ length: 1500 }, (_, i) => `k/${i}`);
    const keys = await readTrashedKeys(async (from, to) => ({ data: all.slice(from, to + 1), error: null }));
    expect(keys.size).toBe(1500);
    const missing = await readTrashedKeys(async () => ({ data: null, error: { code: 'PGRST202', message: 'no fn' } }));
    expect(missing.size).toBe(0);
    await expect(readTrashedKeys(async () => ({ data: null, error: { message: 'down' } }))).rejects.toThrow('down');
  });
});
