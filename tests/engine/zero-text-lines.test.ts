// @ts-expect-error node:fs stays out of the DOM lib used by the app
import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { loadSnapshot } from '../../src/content/snapshot/load-snapshot';
import { stageLines, wrapWords } from '../../src/engine/world/zero/zero-text-lines';
import { STAGE1_TEXTS, STAGE2_TEXTS, STAGE3_TEXTS, STAGE4_TEXTS } from '../../src/engine/world/zero/zero-text-specs';

describe("stage lines in Zero's layout", () => {
  it("draw the owner's stage copy in both locales", () => {
    const en = loadSnapshot('en');
    const vi = loadSnapshot('vi');
    expect(stageLines(en, 'player', STAGE1_TEXTS)[0]).toBe(en.siteText['stage.player.headline']);
    expect(stageLines(vi, 'player', STAGE1_TEXTS)[0]).toBe(vi.siteText['stage.player.headline']);
    expect(stageLines(en, 'shipped', STAGE2_TEXTS)).toEqual([en.siteText['stage.shipped.headline']]);
    expect(stageLines(vi, 'stack', STAGE3_TEXTS)[1]).toBe(vi.siteText['stage.stack.subtitle']);
  });

  it('show the content fallback where the owner has no line yet', () => {
    const en = loadSnapshot('en');
    const vi = loadSnapshot('vi');
    const missing = STAGE4_TEXTS.findIndex((s) => !en.siteText[`stage.timeline.${s.key}`]);
    expect(missing).toBeGreaterThan(-1);
    expect(stageLines(en, 'timeline', STAGE4_TEXTS)[missing]).toBe('Coming soon');
    expect(stageLines(vi, 'timeline', STAGE4_TEXTS)[missing]).toBe('Sắp có');
  });

  it('wrap a line on words, never past the width unless one word is longer', () => {
    expect(wrapWords('Game Engineer in Ho Chi Minh City.', 16)).toEqual(['Game Engineer in', 'Ho Chi Minh', 'City.']);
    expect(wrapWords('Shipped', 16)).toEqual(['Shipped']);
    expect(wrapWords('  ', 16)).toEqual(['']);
  });

  it("no longer reads Zero's text atlas", () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((e: { isDirectory(): boolean; name: string }) =>
        e.isDirectory() ? walk(`${dir}/${e.name}`) : [`${dir}/${e.name}`],
      );
    const offenders = walk('src').filter((p) => /loadZeroAtlas\(['"]texts['"]\)|texts\.ktx2/.test(readFileSync(p, 'utf8') as string));
    expect(offenders).toEqual([]);
    for (const spec of [...STAGE1_TEXTS, ...STAGE2_TEXTS, ...STAGE3_TEXTS, ...STAGE4_TEXTS]) expect(spec).not.toHaveProperty('rect');
  });
});
