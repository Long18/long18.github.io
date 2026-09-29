import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { dockMenuLinks } from '../../../src/hud/dock/dock-menu-helpers';
import { routePath } from '../../../src/plain/routes';

describe('dockMenuLinks', () => {
  // Each case gets its own copy: the built snapshot may share objects with the fixture.
  const noResume = structuredClone(buildSnapshot(snapshotFixture, 'en'));
  const withResume = structuredClone(buildSnapshot(snapshotFixture, 'en'));
  withResume.profile.resume_path = '/assets/resume/William_Resume.pdf';

  it('builds locale-specific plain routes', () => {
    const en = dockMenuLinks('en', withResume);
    const vi = dockMenuLinks('vi', withResume);
    expect(en.find((l) => l.key === 'hud.dock.menu.about')?.href).toBe(
      routePath('about', 'en'),
    );
    expect(vi.find((l) => l.key === 'hud.dock.menu.about')?.href).toBe(
      routePath('about', 'vi'),
    );
    expect(en.find((l) => l.key === 'hud.dock.menu.projects')?.href).toBe(
      routePath('projects', 'en'),
    );
    expect(en.find((l) => l.key === 'hud.dock.menu.earlierVersions')?.href).toBe(
      routePath('versions', 'en'),
    );
  });

  it('hides résumé when profile has no resume URL or path', () => {
    noResume.profile.resume_path = null;
    noResume.profile.resume_url = null;
    const links = dockMenuLinks('en', noResume);
    expect(links.some((l) => l.key === 'hud.dock.menu.resume')).toBe(false);
  });

  it('includes résumé href from snapshot when present', () => {
    const links = dockMenuLinks('en', withResume);
    const resume = links.find((l) => l.key === 'hud.dock.menu.resume');
    expect(resume?.href).toBe('/assets/resume/William_Resume.pdf');
  });
});