import type { Scene } from 'three';

import type { WorldSet, WorldSetContext, WorldSetFactory } from '@long18/engine-world/sets/world-set';

const loaders = import.meta.glob<{ default: WorldSetFactory }>('./*/*-set.ts');

const loaderFor = (stageId: string) => {
  const path = Object.keys(loaders).find((p) => p.includes(`/${stageId}/`));
  return path ? loaders[path] : undefined;
};

/** Builds a stage's set on first show, shows one set at a time, and disposes all on stop. */
export function createSetHost(scene: Scene, ctx: WorldSetContext) {
  const built = new Map<string, WorldSet>();
  const factories = new Map<string, WorldSetFactory>();
  const loading = new Map<string, Promise<WorldSetFactory | undefined>>();
  let active: WorldSet | null = null;

  const factoryFor = (stageId: string): Promise<WorldSetFactory | undefined> => {
    const cached = factories.get(stageId);
    if (cached) return Promise.resolve(cached);
    let p = loading.get(stageId);
    if (!p) {
      const load = loaderFor(stageId);
      p = (load
        ? load().then((m) => {
            factories.set(m.default.stageId, m.default);
            return m.default;
          })
        : Promise.resolve(undefined)
      ).finally(() => {
        loading.delete(stageId);
      });
      loading.set(stageId, p);
    }
    return p;
  };

  void factoryFor('press-start');

  const reveal = (set: WorldSet | null) => {
    for (const s of built.values()) {
      const shown = s === set;
      if (s.root.visible !== shown) s.shown?.(shown);
      s.root.visible = shown;
    }
    active = set;
  };

  const ensureBuilt = async (stageId: string, visible: boolean, onBuilt?: () => void) => {
    const factory = await factoryFor(stageId);
    if (!factory) {
      if (visible) reveal(null);
      return;
    }
    let set = built.get(stageId);
    if (!set) {
      set = factory.build(ctx);
      built.set(stageId, set);
      scene.add(set.root);
    }
    if (visible) reveal(set);
    else {
      set.root.visible = false;
      set.shown?.(false);
    }
    onBuilt?.();
  };

  return {
    show(stageId: string) {
      const hit = built.get(stageId);
      if (hit) {
        reveal(hit);
        return;
      }
      void ensureBuilt(stageId, true);
    },
    update(t: number, time: number, hold: number, speed = 0) {
      active?.update(t, time, hold, speed);
    },
    prewarm(stageId: string, onBuilt?: () => void) {
      if (built.has(stageId)) {
        onBuilt?.();
        return;
      }
      void ensureBuilt(stageId, false, onBuilt);
    },
    dispose() {
      for (const s of built.values()) {
        scene.remove(s.root);
        s.dispose();
      }
      built.clear();
      factories.clear();
      loading.clear();
      active = null;
    },
  };
}