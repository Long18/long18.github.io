import { describe, expect, it } from 'vitest';

import { stageCopy } from '../../src/content/stage-copy';
import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';

const base = buildSnapshot(snapshotFixture, 'en');
const snapshot = { ...base, siteText: { ...base.siteText, 'stage.player.headline': 'I build *games*' } };

describe('stageCopy key-word marks', () => {
  it('drops the stars for pages that show the text as it is', () => {
    expect(stageCopy(snapshot, 'en', 'player').headline).toBe('I build games');
  });
  it('keeps them for the stage line reader', () => {
    expect(stageCopy(snapshot, 'en', 'player', true).headline).toBe('I build *games*');
  });
});
