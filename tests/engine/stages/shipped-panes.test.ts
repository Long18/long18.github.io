import { Group, PerspectiveCamera, Texture } from 'three';
import { describe, expect, it } from 'vitest';

import type { ContentSnapshot } from '../../../src/content/snapshot/build-snapshot';
import { createDisposalTracker } from '../../../src/engine/stages/disposal-tracker';
import { getShippedConfig } from '../../../src/engine/stages/shipped/shipped-config';
import { paneCoverUrls } from '../../../src/engine/stages/shipped/shipped-view-data';
import { buildPaneSubject } from '../../../src/engine/stages/shipped/subjects/pane-subject';
import type { StageContext } from '../../../src/engine/stages/stage-context';

type Projects = Pick<ContentSnapshot, 'projects'>;

const project = (id: string, cover: string | null, published = true) =>
  ({ id, published, cover: cover ? { asset_path: cover } : null, hero: null }) as never;

const snapshot = {
  projects: [
    project('a', '/a.webp'),
    project('b', null),
    project('c', '/c.webp'),
    project('d', '/d.webp', false),
    project('e', '/e.webp'),
  ],
} as Projects;

const ref = (id: string) => ({ ref_table: 'project', ref_id: id }) as never;

describe('paneCoverUrls', () => {
  it('lists featured covers first, then every other published cover once', () => {
    const urls = paneCoverUrls({ featuredRefs: [ref('c'), ref('b'), ref('a')] }, snapshot);
    expect(urls).toEqual(['/c.webp', null, '/a.webp', '/e.webp']);
  });

  it('uses every published cover when nothing is featured', () => {
    expect(paneCoverUrls(undefined, snapshot)).toEqual(['/a.webp', '/c.webp', '/e.webp']);
  });
});

function stageContext(): StageContext {
  const hex = '#334455';
  return {
    root: new Group(),
    camera: new PerspectiveCamera(30, 16 / 9, 0.1, 100),
    tier: 'high',
    reducedMotion: true,
    narrow: false,
    palette: {
      ink: hex, inkRaised: hex, paper: hex, paperSunk: hex,
      accentSoft: hex, accent: hex, accentStrong: hex, signal: hex,
    },
    tracker: createDisposalTracker(),
    subjectFrameDistance: { value: 8 },
  };
}

describe('buildPaneSubject', () => {
  const config = getShippedConfig('high');

  it('does not pile the project panes at fixed depths', () => {
    const subject = buildPaneSubject(stageContext(), config, []);
    subject.pose({
      scrollEased: 0.5, currentFeatured: -1, held: 0, energy: 0,
      time: 0, dt: 0, reducedMotion: true, narrowFactor: 1,
    });
    const z = subject.group.children.slice(0, 3).map((mesh) => mesh.position.z);
    expect(z).not.toEqual([1.2, 1.7, 2.2]);
    expect(new Set(subject.group.children.map((mesh) => mesh.position.z.toFixed(3))).size)
      .toBe(config.panes.front + config.panes.back);
  });

  it('cycles every cover across the panes before repeating', () => {
    const maps = [new Texture(), undefined, new Texture(), new Texture(), new Texture()];
    const subject = buildPaneSubject(stageContext(), config, [], maps);
    const shown = subject.group.children.map(
      (mesh) => (mesh as unknown as { material: { uniforms: { uMap: { value: Texture } } } })
        .material.uniforms.uMap.value,
    );
    expect(shown.slice(0, 5)).toContain(maps[4]);
    expect(shown[5]).toBe(maps[0]);
    expect(shown[1]).not.toBe(maps[0]);
  });
});
