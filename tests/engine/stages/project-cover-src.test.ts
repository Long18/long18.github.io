import { expect, it } from 'vitest';

import { projectCoverSrc } from '../../../src/engine/stages/project-cover-src';

it('uses the cover, else the hero, else null', () => {
  const m = (asset_path: string) => ({ asset_path }) as never;
  const p = (cover: unknown, hero: unknown) => ({ cover, hero }) as never;
  expect([projectCoverSrc(p(m('c'), m('h'))), projectCoverSrc(p(null, m('h'))), projectCoverSrc(p(null, null))]).toEqual(['c', 'h', null]);
});
