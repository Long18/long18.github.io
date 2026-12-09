import { describe, expect, it } from 'vitest';

import {
  buildReports,
  keyFromRef,
  planAssets,
  staticRefsIn,
} from '../../scripts/lib/media-backfill-plan.mjs';

const BASE = 'https://x.supabase.co/storage/v1/object/public/media/';

describe('keyFromRef', () => {
  it('reads the key out of a public URL and drops the query', () => {
    expect(keyFromRef(`${BASE}portfolio/v4/a.png?t=1`)).toBe('portfolio/v4/a.png');
  });
  it('keeps a bare key and ignores site paths and other hosts', () => {
    expect(keyFromRef('explore/main/model.glb')).toBe('explore/main/model.glb');
    expect(keyFromRef('/assets/resume/a.pdf')).toBeNull();
    expect(keyFromRef('https://youtube.com/watch?v=1')).toBeNull();
    expect(keyFromRef(null)).toBeNull();
  });
});

describe('staticRefsIn', () => {
  it('finds key prefixes in a game page', () => {
    const html = `streamingAssets: "${BASE}portfolio/games/Pino/StreamingAssets", url: "${BASE}portfolio/games/Pino/Build/"`;
    expect(staticRefsIn(html)).toEqual([
      'portfolio/games/Pino/StreamingAssets',
      'portfolio/games/Pino/Build',
    ]);
  });
});

describe('planAssets', () => {
  const objects = [
    { name: 'portfolio/v4/a/cover.png', size: 10, mimetype: 'image/png' },
    { name: 'portfolio/v4/a/Cover.png', size: 11, mimetype: 'image/png' },
    { name: 'portfolio/v4/b/x:y.png', size: 12, mimetype: 'image/png' },
  ];

  it('builds every folder from the key prefixes, parents first', () => {
    const plan = planAssets(objects, []);
    expect(plan.folders.map((f) => f.join('/'))).toEqual([
      'portfolio',
      'portfolio/v4',
      'portfolio/v4/a',
      'portfolio/v4/b',
    ]);
  });

  it('keeps the object key and only makes the shown name safe and unique', () => {
    const plan = planAssets(objects, []);
    expect(plan.assets.map((a) => [a.storage_path, a.name])).toEqual([
      ['portfolio/v4/a/Cover.png', 'Cover.png'],
      ['portfolio/v4/a/cover.png', 'cover (1).png'],
      ['portfolio/v4/b/x:y.png', 'x_y.png'],
    ]);
  });

  it('is idempotent: keys that are already assets are skipped', () => {
    const plan = planAssets(objects, objects.map((o) => o.name));
    expect(plan.assets).toEqual([]);
  });
});

describe('buildReports', () => {
  const objects = [
    { name: 'portfolio/v4/a.png', checksum: 'c1' },
    { name: 'portfolio/v4/b.png', checksum: 'c1' },
    { name: 'portfolio/games/G/Build/g.wasm' },
    { name: 'portfolio/legacy/old.png' },
  ];
  const refs = [
    { key: 'portfolio/v4/a.png', prefix: false },
    { key: 'portfolio/v4/gone.png', prefix: false },
    { key: 'portfolio/games/G/Build', prefix: true },
  ];

  it('lists objects nothing points at, counting prefix references', () => {
    expect(buildReports(objects, refs).unused.map((o) => o.name)).toEqual([
      'portfolio/v4/b.png',
      'portfolio/legacy/old.png',
    ]);
  });
  it('lists references with no object', () => {
    expect(buildReports(objects, refs).broken.map((r) => r.key)).toEqual(['portfolio/v4/gone.png']);
  });
  it('groups objects with the same checksum', () => {
    expect(buildReports(objects, refs).duplicates).toEqual([
      ['portfolio/v4/a.png', 'portfolio/v4/b.png'],
    ]);
  });
});
