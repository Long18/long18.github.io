import type { Scene } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from './world-set';

// Sets register themselves by file name, so parallel set beads never edit a shared registry.
const modules = import.meta.glob<{ default: WorldSetFactory }>('./*/*-set.ts', { eager: true });
const factories = new Map(Object.values(modules).map((m) => [m.default.stageId, m.default]));

/** Builds a stage's set on first show, shows one set at a time, and disposes all on stop. */
export function createSetHost(scene: Scene, ctx: WorldSetContext) {
  const built = new Map<string, WorldSet>();
  let active: WorldSet | null = null;
  return {
    show(stageId: string) {
      let set = built.get(stageId);
      const factory = factories.get(stageId);
      if (!set && factory) {
        set = factory.build(ctx);
        built.set(stageId, set);
        scene.add(set.root);
      }
      for (const s of built.values()) s.root.visible = s === set;
      active = set ?? null;
    },
    update(t: number, time: number, hold: number, speed = 0) {
      active?.update(t, time, hold, speed);
    },
    prewarm(stageId: string) {
      let set = built.get(stageId);
      const factory = factories.get(stageId);
      if (!set && factory) {
        set = factory.build(ctx);
        built.set(stageId, set);
        scene.add(set.root);
        set.root.visible = false;
      }
    },
    dispose() {
      for (const s of built.values()) {
        scene.remove(s.root);
        s.dispose();
      }
      built.clear();
      active = null;
    },
  };
}
