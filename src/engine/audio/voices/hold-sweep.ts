import { getHoldClipBuffer } from './hold-clip-buffer';
import {
  HOLD_CLIP_SECONDS,
  HOLD_RATE_SCALE,
  HOLD_SWEEP_LEVEL,
  shotPeakGain,
} from './voice-levels';
import { rampLinear } from './voice-ramp';
import type { HoldSweepVoice } from './voice-types';

export const holdSweepRate = (holdSeconds: number, clipSeconds = HOLD_CLIP_SECONDS): number =>
  (clipSeconds / holdSeconds) * HOLD_RATE_SCALE;

export const createHoldSweepVoice = (ctx: AudioContext, bus: AudioNode): HoldSweepVoice => {
  let src: AudioBufferSourceNode | null = null;
  let out: GainNode | null = null;

  const stopSources = (fadeSeconds: number) => {
    if (!src || !out) return;
    const t = ctx.currentTime;
    if (fadeSeconds > 0) rampLinear(out.gain, 0, fadeSeconds, t);
    const stopSrc = src;
    const stopOut = out;
    const teardown = () => {
      try {
        stopSrc.stop();
      } catch {
        /* noop */
      }
      stopOut.disconnect();
    };
    if (fadeSeconds > 0) setTimeout(teardown, fadeSeconds * 1000 + 40);
    else teardown();
    src = null;
    out = null;
  };

  return {
    start(progress: number, holdSeconds: number, at = ctx.currentTime) {
      stopSources(0);
      const buffer = getHoldClipBuffer(ctx);
      const rate = holdSweepRate(holdSeconds, buffer.duration);
      src = ctx.createBufferSource();
      src.buffer = buffer;
      src.playbackRate.value = rate;
      out = ctx.createGain();
      out.gain.value = 0;
      rampLinear(out.gain, shotPeakGain(HOLD_SWEEP_LEVEL), 0.04, at);
      src.connect(out);
      out.connect(bus);
      const seek = progress * HOLD_RATE_SCALE * buffer.duration;
      src.start(at, seek);
    },
    stop(fadeSeconds: number) {
      stopSources(fadeSeconds);
    },
  };
};