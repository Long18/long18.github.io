import { useExperienceStore } from '../../../store/experience-store';
import { loaderDrops } from './loader-drops';
import type { PickRay } from './loader-drops';
import { createSqueak } from './loader-squeak';

type RayLayer = { pointerRay(clientX: number, clientY: number, out: PickRay): void };

/** Ground x where a ray meets y = 0, or 0 when it points up. */
const groundX = (r: PickRay) => (r.dy < -1e-6 ? r.ox + r.dx * (-r.oy / r.dy) : 0);

/**
 * Tap to drop a jelly person, tap a person to make it hop (with a squeak when the site sound is on), only while loading.
 * Steps the physics on its own frame loop; the press-start cast reads `loaderDrops`. Returns a stop function.
 */
export function startLoaderGame(layer: RayLayer): () => void {
  const squeak = createSqueak();
  const ray: PickRay = { ox: 0, oy: 0, oz: 0, dx: 0, dy: 0, dz: 0 };
  const loading = () => useExperienceStore.getState().snapshot.phase === 'loading';
  const onDown = (e: PointerEvent) => {
    if (!loading() || e.button > 0) return;
    layer.pointerRay(e.clientX, e.clientY, ray);
    const hit = loaderDrops.pick(ray);
    if (hit >= 0) {
      loaderDrops.bounce(hit);
      if (useExperienceStore.getState().snapshot.soundOn) squeak.play(1 + (hit % 3) * 0.18);
    } else loaderDrops.drop(groundX(ray));
  };
  window.addEventListener('pointerdown', onDown);
  let last = performance.now();
  let frame = requestAnimationFrame(function tick(now) {
    loaderDrops.step((now - last) / 1000);
    last = now;
    frame = requestAnimationFrame(tick);
  });
  return () => {
    window.removeEventListener('pointerdown', onDown);
    cancelAnimationFrame(frame);
    squeak.stop();
    loaderDrops.clear();
  };
}
