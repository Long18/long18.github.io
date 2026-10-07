import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import type { CoverKind } from '../core/covers/cover-kind';
import type { EngineSnapshot } from '../core/engine/snapshot';
import { createLoadingState } from '../core/loading/loading-state';
import type { ExperienceSnapshot } from '../core/snapshot';
import { bindStageSnapshot, viewFor } from '../stages/stage-registry';
import type { Intent } from '../core/snapshot';
import { attachGateDraw } from './gate-draw';
import { armPressStartDemo } from '../stages/press-start/press-start-front';
import type { StageContext } from '../stages/stage-context';
import type { StageView } from '../stages/stage-view';
import { createRendererHost } from './renderer-host';
import { createSceneDirector } from './scene-director';

const STAGE_IDS = ['press-start', 'player', 'shipped', 'stack', 'timeline', 'explore'] as const;

const CONTENT_STAGE: Record<string, (typeof STAGE_IDS)[number]> = {
  '1': 'player',
  '2': 'shipped',
  '3': 'stack',
  '4': 'timeline',
  '5': 'explore',
};

function coverKind(value: string | null | undefined): CoverKind {
  if (value === 'shatter' || value === 'tunnel' || value === 'cut' || value === 'paper') return value;
  return 'paper';
}

function toEngineSnapshot(snapshot: ExperienceSnapshot, drawing = false): EngineSnapshot {
  return {
    phase: snapshot.phase,
    loadProgress: snapshot.loadProgress,
    stageId:
      snapshot.phase === 'loading' || snapshot.phase === 'gate'
        ? 'press-start'
        : (CONTENT_STAGE[snapshot.stageId] ?? 'player'),
    stageIndex: snapshot.stageIndex,
    totalProgress: snapshot.totalProgress,
    localProgress: snapshot.localProgress,
    gate: snapshot.gate
      ? {
          shown: snapshot.gate.shown,
          holdProgress: snapshot.gate.holdProgress,
          strokeProgress: 0,
          strokeDrawing: drawing && snapshot.phase === 'gate' && snapshot.gate.shown,
          strokeNearComplete: false,
          strokeSpeed: 0,
          strokeAccepted: false,
          holding: snapshot.gate.holding,
          cover: coverKind(snapshot.gate.cover),
        }
      : null,
    handover: snapshot.handover
      ? {
          cover: coverKind(snapshot.handover.cover),
          t: snapshot.handover.t,
          swapped: snapshot.handover.swapped,
        }
      : null,
    hint: snapshot.hint,
    tier: snapshot.tier,
    soundOn: snapshot.soundOn,
    sceneTone: snapshot.sceneTone,
  };
}

export function mountPortScene(
  canvas: HTMLCanvasElement,
  read: () => ExperienceSnapshot,
  onReady?: () => void,
  send?: (intent: Intent) => void,
): { stop: () => void } {
  bindStageSnapshot(loadSnapshot('en'));
  const views = new Map<string, StageView<StageContext>>();
  for (const id of STAGE_IDS) {
    const view = viewFor(id);
    if (view) views.set(id, view);
  }
  const host = createRendererHost({ canvas, tier: read().tier });
  const director = createSceneDirector({
    host,
    loading: createLoadingState(),
    stageIds: STAGE_IDS,
    tier: read().tier,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    narrow: window.innerWidth < 768,
    stageViews: views,
  });
  let alive = true;
  let frame = 0;
  let last = performance.now();
  let shown: string | null = null;
  // A press anywhere but a control draws: the frost clears under the fingertip (Port hud `data-drawing`).
  let drawing = false;
  const onDown = (event: PointerEvent) => {
    drawing = !(event.target instanceof Element && event.target.closest('button, a, input'));
  };
  const onUp = () => {
    drawing = false;
  };
  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
  const detachDraw = send ? attachGateDraw(send, () => read().phase === 'gate') : () => undefined;
  const tick = (now: number) => {
    if (!alive) return;
    const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
    last = now;
    const snapshot = toEngineSnapshot(read(), drawing);
    const view = views.get(snapshot.stageId);
    if (view && snapshot.stageId !== shown) {
      if (shown) views.get(shown)?.leave?.();
      view.enter();
      shown = snapshot.stageId;
    }
    // Opening gate keeps scroll at stage 1. The hand still has to be in the drawing beat.
    const opening = snapshot.phase === 'loading' || snapshot.phase === 'gate';
    if (snapshot.phase === 'gate') armPressStartDemo();
    const scrub = opening ? 0.4 : snapshot.localProgress;
    view?.scrub(scrub);
    if (snapshot.gate?.holding) view?.hold?.(snapshot.gate.holdProgress);
    view?.update(dt, 0);
    director.frame(snapshot, dt);
    frame = requestAnimationFrame(tick);
  };
  void director.build().then(() => {
    if (!alive) return;
    host.resize();
    director.bindPointer(canvas);
    onReady?.();
    frame = requestAnimationFrame(tick);
  });
  const onResize = () => {
    host.resize();
    director.resizePasses();
  };
  window.addEventListener('resize', onResize);
  return {
    stop() {
      alive = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      detachDraw();
      director.dispose();
      host.dispose();
    },
  };
}
