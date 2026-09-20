import { useEffect, useRef, useState } from 'react';

import { createEngine } from './engine/core/engine/engine';
import { createLoadingState } from './engine/core/loading/loading-state';
import {
  resolveInitialQuality,
  type QualitySignals,
} from './engine/core/quality/quality-manager';
import { startFrameLoop } from './engine/frame-loop';
import { attachInput } from './engine/input/attach-input';
import {
  createSceneRuntime,
  renderSceneFrame,
} from './engine/render/attach-scene-runtime';
import { createRendererHost } from './engine/render/renderer-host';
import { HudRoot } from './hud/hud-root';
import { StagePanels } from './panels/stage-panels';
import { useDocumentLocale } from './panels/use-document-locale';
import { writeStoredMode } from './plain/mode/mode-storage';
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

function redirectToPlainMode(): void {
  writeStoredMode('plain');
  const url = new URL(window.location.href);
  url.searchParams.set('plain', '');
  window.location.replace(url.toString());
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [store, setStore] = useState<EngineStore | null>(null);
  const locale = useDocumentLocale();
  const [reducedMotion] = useState(prefersReducedMotion);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    let loopStop: (() => void) | null = null;
    let teardown: (() => void) | null = null;

    const run = async (): Promise<void> => {
      const quality = resolveInitialQuality(readQualitySignals());
      const narrow = window.matchMedia('(max-width: 48rem)').matches;
      const reducedMotion = readQualitySignals().prefersReducedMotion;

      let contextLost = false;
      let host: ReturnType<typeof createRendererHost>;
      try {
        host = createRendererHost({
          canvas,
          tier: quality.tier,
          onContextLost: () => {
            contextLost = true;
          },
          onContextRestored: () => {
            contextLost = false;
          },
        });
      } catch {
        redirectToPlainMode();
        return;
      }

      const loading = markLoadingReadyWhenEmpty();
      const runtime = await createSceneRuntime({
        host,
        loading,
        tier: quality.tier,
        reducedMotion,
        narrow,
      });

      if (cancelled) {
        runtime.director.dispose();
        host.dispose();
        return;
      }

      const syncCamera = (): void => {
        host.resize();
        runtime.director.resizePasses();
        const w = canvas.clientWidth;
        const h = Math.max(1, canvas.clientHeight);
        runtime.director.camera.aspect = w / h;
        runtime.director.camera.updateProjectionMatrix();
      };
      syncCamera();
      window.addEventListener('resize', syncCamera);

      const engine = createEngine({
        segments: runtime.segments,
        narrow,
        reducedMotion,
        loading,
      });
      const engineStore = createEngineStore(engine);
      queueMicrotask(() => setStore(engineStore));

      const input = attachInput(window, engineStore.dispatch, {
        viewportHeight: () => window.innerHeight,
        gateShown: () => engine.getSnapshot().gate?.shown ?? false,
      });

      const loop = startFrameLoop({
        step: (dt) => {
          engine.step(dt);
          if (!contextLost) {
            renderSceneFrame(runtime.director, engine.getSnapshot(), dt, engine.frameKept);
          }
        },
        raf: (cb) => requestAnimationFrame(cb),
        caf: (id) => cancelAnimationFrame(id),
        doc: document,
      });
      loopStop = loop.stop;

      teardown = () => {
        loop.stop();
        input.detach();
        engineStore.destroy();
        setStore(null);
        window.removeEventListener('resize', syncCamera);
        runtime.director.dispose();
        host.dispose();
      };
    };

    void run();

    return () => {
      cancelled = true;
      loopStop?.();
      teardown?.();
    };
  }, []);

  return (
    <div className="app-shell">
      <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />
      {store ? (
        <>
          <HudRoot store={store} />
          <StagePanels
            store={store}
            locale={locale}
            reducedMotion={reducedMotion}
          />
        </>
      ) : null}
    </div>
  );
}