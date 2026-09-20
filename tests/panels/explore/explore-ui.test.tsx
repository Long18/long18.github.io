import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { ExploreCard } from '../../../src/panels/explore/explore-card';
import { ExploreDeck } from '../../../src/panels/explore/explore-deck';
import { ExploreGrid } from '../../../src/panels/explore/explore-grid';
import { publishedExploreProjects } from '../../../src/panels/explore/explore-projects';

describe('Explore UI', () => {
  const enSnapshot = buildSnapshot(snapshotFixture, 'en');
  const viSnapshot = buildSnapshot(snapshotFixture, 'vi');
  const enProjects = publishedExploreProjects(enSnapshot);
  const viProjects = publishedExploreProjects(viSnapshot);

  it('renders every published project in the grid for both locales', () => {
    for (const [locale, projects] of [
      ['en', enProjects],
      ['vi', viProjects],
    ] as const) {
      const html = renderToString(
        <ExploreGrid
          projects={projects}
          ariaLabel="Projects"
          focusedIndex={0}
          onFocusIndexChange={() => {}}
          onOpenProject={() => {}}
        />,
      );
      for (const project of projects) {
        expect(html).toContain(project.title);
      }
      expect(locale).toBeDefined();
    }
  });

  it('renders the quick-look dialog with close control', () => {
    const project = enProjects[0];
    if (!project) {
      throw new Error('fixture project missing');
    }
    const html = renderToString(
      <ExploreCard
        locale="en"
        snapshot={enSnapshot}
        project={project}
        returnTileIndex={0}
        onClose={() => {}}
      />,
    );
    expect(html).toContain('role="dialog"');
    expect(html).toContain('Close');
    expect(html).toContain(project.title);
  });

  it('renders one deck project with previous and next', () => {
    const html = renderToString(
      <ExploreDeck
        locale="en"
        projects={enProjects}
        index={0}
        ariaLabel="Deck"
        onIndexChange={() => {}}
        onOpenProject={() => {}}
      />,
    );
    expect(html).toContain(enProjects[0]?.title ?? '');
    expect(html).toContain('Previous');
    expect(html).toContain('Next');
  });
});