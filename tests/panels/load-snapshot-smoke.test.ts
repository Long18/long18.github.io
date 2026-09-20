import { describe, expect, it } from 'vitest';

import { stageCopy } from '../../src/content/stage-copy';
import { loadPanelSnapshot } from '../../src/panels/stage-panel-snapshot';

describe('loadPanelSnapshot', () => {
  it('falls back to fixture stage site text when generated snapshot is empty', () => {
    const snapshot = loadPanelSnapshot('en');
    expect(stageCopy(snapshot, 'en', 'player').headline).toBe('I build games');
    const viSnapshot = loadPanelSnapshot('vi');
    expect(stageCopy(viSnapshot, 'vi', 'player').headline).toBe('Tôi cook game');
  });
});