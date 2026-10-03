import { describe, expect, it } from 'vitest';
import { Group, Mesh, PerspectiveCamera, Scene } from 'three';

import { buildSnapshot } from '../../../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../../../src/content/snapshot/fixture';
import { createDisposalTracker } from '../../../../src/engine/stages/disposal-tracker';
import {
  createTimelineView,
  formatExperienceYears,
  timelineExperienceYears,
  timelineViewDataFromSnapshot,
} from '../../../../src/engine/stages/timeline';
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

describe('timeline years labels', () => {
  it('formats open-ended experience with present label from content', () => {
    expect(formatExperienceYears({ started_on: '2025-01-01', ended_on: null }, 'today')).toBe(
      '2025 – today',
    );
  });

  it('resolves years from snapshot experience refs', () => {
    const base = buildSnapshot(snapshotFixture, 'en');
    const snapshot = {
      ...base,
      siteText: {
        ...base.siteText,
        'stage.timeline.subtitle': '2021 to today',
      },
      stageContent: [
        {
          stage_id: 'timeline',
          slot: 'entries',
          ref_table: 'experience',
          ref_id: 'exp-fixture',
          sort: 1,
        },
      ],
    };
    const years = timelineExperienceYears(snapshot);
    expect(years).toEqual(['2020 – today']);
    expect(timelineViewDataFromSnapshot(snapshot).entryYears).toEqual(years);
  });
});

describe('timeline years scene', () => {
  it('hides all year meshes after yearsHide beat', async () => {
    const ctx = makeContext();
    const view = createTimelineView({
      entryCount: 2,
      entryYears: ['2024 – 2025', '2022 – 2024'],
    });
    await view.build(ctx, ctx.tracker.signal);
    const frontScene = new Scene();
    view.mountFront(frontScene);
    view.scrub(0.95);
    let visible = 0;
    frontScene.traverse((object) => {
      const mesh = object as Mesh;
      if (mesh.isMesh && mesh.visible) visible += 1;
    });
    expect(visible).toBe(0);
    view.teardown();
  });

  it('mountFront moves years off the stage root', async () => {
    const ctx = makeContext();
    const view = createTimelineView({ entryCount: 1, entryYears: ['2025 – now'] });
    await view.build(ctx, ctx.tracker.signal);
    const frontScene = new Scene();
    view.mountFront(frontScene);
    expect(frontScene.children.length).toBe(1);
    expect(ctx.root.children.length).toBe(2);
    view.teardown();
  });

  it('shows one year mark mid-scroll under reduced motion', async () => {
    const ctx = makeContext();
    const view = createTimelineView({
      entryCount: 2,
      entryYears: ['2024 – 2025', '2022 – 2024'],
    });
    await view.build(ctx, ctx.tracker.signal);
    const frontScene = new Scene();
    view.mountFront(frontScene);
    view.scrub(0.5);
    let visible = 0;
    frontScene.traverse((object) => {
      const mesh = object as Mesh;
      if (mesh.isMesh && mesh.visible) visible += 1;
    });
    expect(visible).toBe(1);
    view.teardown();
  });
});