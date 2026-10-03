import { describe, expect, it } from 'vitest';
import { Group, PerspectiveCamera } from 'three';

import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import { exploreConfigBase } from '../../../../src/engine/stages/explore/explore-config';
import { exploreViewDataDefault } from '../../../../src/engine/stages/explore/explore-data';
import {
  buildMarkersSubject,
  mapPointFromUv,
} from '../../../../src/engine/stages/explore/subjects/markers-subject';
import { buildMapSubject } from '../../../../src/engine/stages/explore/subjects/map-subject';
import type { StageContext, StagePalette } from '../../../../src/engine/stages/stage-context';

const palette: StagePalette = {
  ink: '#1a1a1a',
  inkRaised: '#333333',
  paper: '#f5f1e8',
  paperSunk: '#e8e0d0',
  accentSoft: '#ffe8a3',
  accent: '#ffd54f',
  accentStrong: '#f0b429',
  signal: '#e85d04',
};

const TOWER = { u: 0.5, v: 0.47 };
const WEB_SPOT: [number, number] = [0.34, 0.24];

function makeContext(): StageContext {
  return {
    root: new Group(),
    camera: new PerspectiveCamera(30, 16 / 9, 0.1, 200),
    tier: 'high',
    reducedMotion: true,
    narrow: false,
    palette,
    tracker: createDisposalTracker(),
    subjectFrameDistance: { value: 5 },
  };
}

describe('marker map coordinates', () => {
  it('maps the same normalised uv to proportional plane units at both aspects', () => {
    const narrow = { w: 10 * (16 / 9), h: 10 };
    const wide = { w: 10 * 2, h: 10 };
    const towerNarrow = mapPointFromUv(TOWER.u, TOWER.v, narrow.w, narrow.h);
    const towerWide = mapPointFromUv(TOWER.u, TOWER.v, wide.w, wide.h);
    expect(towerNarrow.x).toBeCloseTo(0, 6);
    expect(towerWide.x).toBeCloseTo(0, 6);

    const webNarrow = mapPointFromUv(WEB_SPOT[0], WEB_SPOT[1], narrow.w, narrow.h);
    const webWide = mapPointFromUv(WEB_SPOT[0], WEB_SPOT[1], wide.w, wide.h);
    expect(webWide.x / webNarrow.x).toBeCloseTo(wide.w / narrow.w, 4);
    expect(webWide.y).toBeCloseTo(webNarrow.y, 6);
  });

  it('parents markers under map content so framing scale moves them with the artwork', () => {
    const ctx = makeContext();
    const map = buildMapSubject(ctx, exploreConfigBase);
    const markers = buildMarkersSubject(
      ctx,
      exploreConfigBase,
      exploreViewDataDefault.markers,
      map.width,
      map.height,
    );
    map.content.add(markers.group);
    const marker = markers.group.children[0] as Group;
    const localX = marker.position.x;
    const localY = marker.position.y;
    map.pose({ framingScale: 2.288 });
    marker.updateWorldMatrix(true, false);
    const worldX = marker.position.x * map.content.scale.x;
    const worldY = marker.position.y * map.content.scale.y;
    expect(worldX).toBeCloseTo(localX * 2.288, 4);
    expect(worldY).toBeCloseTo(localY * 2.288, 4);
  });
});