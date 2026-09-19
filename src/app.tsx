import { useEffect, useRef, useState } from 'react';

import { STAGES } from './content/stages';
import { createEngine } from './engine/core/engine/engine';
import { createLoadingState } from './engine/core/loading/loading-state';
import {
  resolveInitialQuality,
  type QualitySignals,
} from './engine/core/quality/quality-manager';
import { startFrameLoop } from './engine/frame-loop';
import { attachInput } from './engine/input/attach-input';
import { initClearCanvas } from './engine/render/clear-canvas';
import { toSegment } from './engine/stages/empty-stage';
import { HudRoot } from './hud/hud-root';
import { createEngineStore, type EngineStore } from './store/engine-store';

function readQualitySignals(): QualitySignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    deviceMemoryGb: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches,
    saveData: nav.connection?.saveData,
  };
}

function markLoadingReadyWhenEmpty(): ReturnType<typeof createLoadingState> {
  const loading = createLoadingState();
  if (loading.snapshot().total === 0) {
    loading.register('story');
    loading.done('story');
  }
  return loading;
}

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [store, setStore] = useState<EngineStore | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { pixelRatioCap } = resolveInitialQuality(readQualitySignals());
    const pixelRatio = Math.min(window.devicePixelRatio, pixelRatioCap);
    const releaseCanvas = initClearCanvas({ canvas, pixelRatio });

    const loading = markLoadingReadyWhenEmpty();
    const segments = STAGES.map((stage) => toSegment(stage));
    const narrow = window.matchMedia('(max-width: 48rem)').matches;
    const reducedMotion = readQualitySignals().prefersReducedMotion;

    const engine = createEngine({
      segments,
      narrow,
      reducedMotion,
      loading,
    });
    const engineStore = createEngineStore(engine);
    setStore(engineStore);

    const input = attachInput(window, engineStore.dispatch, {
      viewportHeight: () => window.innerHeight,
      gateShown: () => engine.getSnapshot().gate?.shown ?? false,
    });

    const loop = startFrameLoop({
      step: (dt) => engine.step(dt),
      raf: (cb) => requestAnimationFrame(cb),
      caf: (id) => cancelAnimationFrame(id),
      doc: document,
    });

    return () => {
      loop.stop();
      input.detach();
      engineStore.destroy();
      setStore(null);
      releaseCanvas();
    };
  }, []);

  return (
    <div className="app-shell">
      <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
      {store ? <HudRoot store={store} /> : null}
    </div>
  );
}