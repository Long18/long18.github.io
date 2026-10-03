import { describe, expect, it } from 'vitest';

import seedSql from '../../supabase/seed.sql?raw';

// Every file under public/assets, keyed as the site serves it ("/assets/...").
const publicAssets = new Set(
  Object.keys(import.meta.glob('../../public/assets/**/*')).map((key) =>
    key.replace('../../public', ''),
  ),
);

const mediaInserts = (seedSql.match(/INSERT INTO public\.project_media[\s\S]*?\);/g) ?? []).join('\n');
const seededAssetPaths = [...new Set(mediaInserts.match(/'\/assets\/[^']+'/g) ?? [])].map(
  (quoted) => quoted.slice(1, -1),
);

describe('seeded legacy project media', () => {
  it('references legacy assets', () => {
    expect(seededAssetPaths.length).toBeGreaterThan(0);
  });

  it.each(seededAssetPaths)('%s exists under public/', (path) => {
    expect(publicAssets.has(path)).toBe(true);
  });

  it('gives the Crypto Quest hero its size and a text alternative', () => {
    const hero = seedSql.match(/'pm10000004-hero'[\s\S]*?\);/)?.[0] ?? '';
    expect(hero).toContain("'/assets/images/game/cryptoquest.png'");
    expect(hero).toMatch(/1024, 896/);
    expect(hero).toMatch(/"en": "[^"]{10,}"/);
  });
});
