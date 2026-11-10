import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

const snapshot = { loadProgress: 0, phase: 'loading' };

describe('HudLoader', () => {
  it('draws the loading screen on a first visit', async () => {
    vi.resetModules();
    vi.doMock('../../src/store/experience-store', () => ({
      fastVisit: false,
      useExperienceStore: (pick: (state: { snapshot: typeof snapshot }) => unknown) => pick({ snapshot }),
    }));
    const { HudLoader } = await import('../../src/hud/hud-loader');
    expect(renderToString(<HudLoader locale="en" />)).toContain('class="loader"');
  });

  it('draws nothing on a repeat visit, so back never flashes it', async () => {
    vi.resetModules();
    vi.doMock('../../src/store/experience-store', () => ({
      fastVisit: true,
      useExperienceStore: (pick: (state: { snapshot: typeof snapshot }) => unknown) => pick({ snapshot }),
    }));
    const { HudLoader } = await import('../../src/hud/hud-loader');
    expect(renderToString(<HudLoader locale="en" />)).toBe('');
  });
});
