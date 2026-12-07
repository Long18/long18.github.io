import { buildSnapshot, type ContentSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';

// Plain page tests render a committed snapshot: the generated one is gitignored (D11) and absent in CI.
const both = (en: string) => ({ en, vi: `${en} (vi)` });
const play = 'proj-play';
const section = 'sec-proj-play-build';

const project = {
  id: play,
  slug: 'store-game',
  title: 'Store Game',
  headline: both('A game on the store'),
  category_id: 'cat-web',
  engine: 'Unity',
  started_on: '2025-03',
  ended_on: null,
  team_size: 4,
  team_note: { en: '' },
  role: both('Built the level editor'),
  summary: { en: '' },
  outcome: { en: '' },
  highlights: [{ title: both('Level packs'), text: both('Shipped remote level packs') }],
  tech: ['Unity', 'C#'],
  links: { store: 'https://play.google.com/store/apps/details?id=store.game', appStore: null, site: null, source: null, video: null, play: null },
  metrics: { downloads: { mode: 'live', sources: [] } },
  featured: true,
  published: true,
  sort: 1,
};

const block = (id: string, kind: string, sort: number, items: unknown[] = []) => ({
  id,
  section_id: section,
  kind,
  heading: { en: '' },
  body: kind === 'text' ? both('How the editor works') : { en: '' },
  items,
  width: null,
  arrangement: null,
  motion: null,
  sort,
});

const media = (id: string, blockId: string, kind: string, path: string, sort: number) => ({
  id,
  project_id: play,
  slot: 'block',
  block_id: blockId,
  kind,
  path,
  url: null,
  poster_path: null,
  playback: kind === 'video' ? 'controls' : null,
  alt: both(`Alt ${id}`),
  caption: both(`Caption ${id}`),
  width: 1280,
  height: 720,
  speed: 'auto',
  sort,
});

export function plainSnapshot(locale: ContentSnapshot['locale']): ContentSnapshot {
  return buildSnapshot(
    {
      ...snapshotFixture,
      project: [...snapshotFixture.project, project],
      project_section: [
        ...snapshotFixture.project_section,
        { id: section, project_id: play, slug: 'build', title: both('Build'), sort: 1 },
      ],
      project_block: [
        ...snapshotFixture.project_block,
        block('blk-play-text', 'text', 1),
        block('blk-play-stats', 'stats', 2, [{ figure: '1M+', caption: both('Downloads') }]),
        block('blk-play-media', 'gallery', 3),
      ],
      project_media: [
        ...snapshotFixture.project_media,
        media('pm-play-video', 'blk-play-media', 'video', '/m/play.mp4', 1),
        media('pm-play-a', 'blk-play-media', 'image', '/m/play-a.jpg', 2),
        media('pm-play-b', 'blk-play-media', 'image', '/m/play-b.jpg', 3),
      ],
    },
    locale,
  );
}
