import { describe, expect, it } from 'vitest';
import { renderToString } from 'react-dom/server';

import { buildSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../src/content/snapshot/fixture';
import { ExploreMapUi } from '../../../src/panels/explore/explore-map-ui';
import { publishedExploreProjects } from '../../../src/panels/explore/explore-projects';

describe('Explore list switch', () => {
  const snapshot = buildSnapshot(snapshotFixture, 'en');
  const projects = publishedExploreProjects(snapshot);

  it('renders List with aria-pressed false on the map view', () => {
    const html = renderToString(
      <ExploreMapUi
        locale="en"
        listMode={false}
        projects={projects}
        onToggleList={() => {}}
      />,
    );
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('List');
  });

  it('renders Map when the list view is active', () => {
    const html = renderToString(
      <ExploreMapUi
        locale="en"
        listMode
        projects={projects}
        onToggleList={() => {}}
      />,
    );
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Map');
  });
});