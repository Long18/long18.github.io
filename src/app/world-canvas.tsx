import { useEffect, useRef } from 'react';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { WorldLayer } from '../engine/world/world-layer';
import { useExperienceStore } from '../store/experience-store';
import type { QualityTier } from '../engine/core/snapshot';

/** Wait after the first drawn frame before the loader turns clear, so the counter shows alone first. */
const GAME_DELAY_MS = 450;

/** Paper world canvas under the DOM stages; the world chunk is requested at mount, and while loading it also hosts the drop game. */
export function WorldCanvas({ tier, onLayer }: { tier: QualityTier; onLayer: (layer: WorldLayer | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let layer: WorldLayer | null = null;
    let cancelled = false;
    let stopGame: (() => void) | null = null;
    let ready = 0;
    const root = document.documentElement;
    import('../engine/world/world-layer')
      .then(async ({ createWorldLayer }) => {
        if (cancelled) return;
        const snapshot = loadSnapshot(useExperienceStore.getState().locale);
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const made = createWorldLayer(canvas, { tier, sets: { snapshot, reducedMotion } });
        layer = made;
        const draw = made.frame.bind(made);
        let marked = false;
        made.frame = (...args) => {
          draw(...args);
          if (!marked) {
            marked = true;
            canvas.dataset.drawn = 'true';
            if (!reducedMotion && useExperienceStore.getState().snapshot.phase === 'loading') {
              ready = window.setTimeout(() => {
                if (useExperienceStore.getState().snapshot.phase === 'loading') root.dataset.loaderGame = 'on';
              }, GAME_DELAY_MS);
            }
          }
        };
        made.prewarm('press-start');
        onLayer(made);
        if (!reducedMotion) {
          const [{ startLoaderGame }, { createDropPoses }] = await Promise.all([
            import('../engine/world/loader-game/loader-game-input'),
            import('../engine/world/loader-game/loader-drops'),
          ]);
          if (cancelled) return;
          // Build the jelly pool for the nine cast members plus every drop now, not on the first tap.
          made.prepare([...createDropPoses(), ...createDropPoses().slice(0, 9)]);
          stopGame = startLoaderGame(made);
        }
      })
      .catch(() => {
        // No WebGL: DOM stages stay readable without the world.
      });
    return () => {
      cancelled = true;
      clearTimeout(ready);
      delete root.dataset.loaderGame;
      stopGame?.();
      onLayer(null);
      layer?.stop();
    };
  }, [tier, onLayer]);

  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />;
}
