import { useEffect, useRef, useState } from 'react';

import { STAGES } from './content/stages';
import { createEngine, type EngineIntent } from './engine/core/engine/engine';
import {
  resolveInitialQuality,
  type QualitySignals,
} from './engine/core/quality/quality-manager';
import { startFrameLoop } from './engine/frame-loop';
import { attachInput } from './engine/input/attach-input';
import {
  createSceneRuntime,
  rethrowUnlessAborted,
  renderSceneFrame,
} from './engine/render/attach-scene-runtime';
import {
  createContextRecovery,
  markLoadingReadyWhenEmpty,
  rebuildSceneDirectorOnce,
} from './engine/render/context-recovery';
import { createRendererHost } from './engine/render/renderer-host';
import { HudRoot } from './hud/hud-root';
import { StagePanels } from './panels/stage-panels';
import { useDocumentLocale } from './panels/use-document-locale';
import { attachAudio } from './engine/audio/attach-audio';
import { redirectToPlainMode } from './plain/mode/redirect-to-plain';
import { attachExperienceTracking } from './analytics/track-experience';
import { trackEvent } from './analytics/track';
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

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [store, setStore] = useState<EngineStore | null>(null);
  const locale = useDocumentLocale();
  const [reducedMotion] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    const abort = new AbortController();
    let loopStop: (() => void) | null = null;
    let teardown: (() => void) | null = null;

    const run = async (): Promise<void> => {
      const signals = readQualitySignals();
      const quality = resolveInitialQuality(signals);
      const narrow = window.matchMedia('(max-width: 48rem)').matches;
      const recovery = createContextRecovery();
      const loading = markLoadingReadyWhenEmpty();
      const sceneRef: {
        runtime: Awaited<ReturnType<typeof createSceneRuntime>> | null;
      } = { runtime: null };
      let syncCamera = (): void => {};

      let host: ReturnType<typeof createRendererHost>;
      let detachExperienceTracking: (() => void) | null = null;
      try {
        host = createRendererHost({
          canvas,
          tier: quality.tier,
          onContextLost: () => {
            trackEvent({ event_name: 'webgl_context_lost' });
            recovery.onContextLost();
          },
          onContextRestored: () => {
            void rebuildSceneDirectorOnce(
              recovery,
              {
                host,
                loading,
                stageIds: STAGES.map((s) => s.id),
                tier: quality.tier,
                reducedMotion: signals.prefersReducedMotion,
                narrow,
                disposeCurrent: () => sceneRef.runtime!.director.dispose(),
              },
              (director) => {
                sceneRef.runtime!.director = director;
                syncCamera();
              },
            );
          },
        });
      } catch {
        redirectToPlainMode();
        return;
      }

      let dispatchToEngine: ((intent: EngineIntent) => void) | null = null; // engine is created after the runtime
      sceneRef.runtime = await createSceneRuntime({
        host,
        signal: abort.signal,
        dispatch: (intent) => dispatchToEngine?.(intent),
        loading,
        tier: quality.tier,
        reducedMotion: signals.prefersReducedMotion,
        narrow,
      });
      const runtime = sceneRef.runtime;

      if (cancelled) {
        runtime.director.dispose();
        host.dispose();
        return;
      }

      syncCamera = (): void => {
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
        reducedMotion: signals.prefersReducedMotion,
        loading,
        initialQualityTier: quality.tier,
      });
      const engineStore = createEngineStore(engine);
      dispatchToEngine = engineStore.dispatch;
      queueMicrotask(() => setStore(engineStore));
      detachExperienceTracking = attachExperienceTracking(engineStore);

      const input = attachInput(window, engineStore.dispatch, {
        viewportHeight: () => window.innerHeight,
        gateShown: () => engine.getSnapshot().gate?.shown ?? false,
      });

      const audio = attachAudio({ engine, unlockTarget: canvas });

      const loop = startFrameLoop({
        step: (dt) => {
          engine.step(dt);
          const snapshot = engine.getSnapshot();
          audio.frame(snapshot, dt);
          if (!recovery.paused()) {
            renderSceneFrame(runtime.director, snapshot, dt, engine.frameKept);
          }
        },
        raf: (cb) => requestAnimationFrame(cb),
        caf: (id) => cancelAnimationFrame(id),
        doc: document,
      });
      loopStop = loop.stop;

      teardown = () => {
        detachExperienceTracking?.();
        detachExperienceTracking = null;
        loop.stop();
        audio.detach();
        input.detach();
        engineStore.destroy();
        setStore(null);
        window.removeEventListener('resize', syncCamera);
        runtime.director.dispose();
        host.dispose();
      };
    };

    run().catch(rethrowUnlessAborted);

    return () => {
      cancelled = true;
      abort.abort();
      loopStop?.();
      teardown?.();
    };
  }, []);

  return (
    <div className="app-shell">
      <canvas ref={canvasRef} className="scene-canvas" role="application" />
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