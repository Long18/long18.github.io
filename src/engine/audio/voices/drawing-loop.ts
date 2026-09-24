import { getNoiseBuffer } from './noise-cache';
import { DRAWING_LOOP_LEVEL_MAX, DRAWING_SPEED_FULL } from './voice-levels';
import { followTarget, rampLinear } from './voice-ramp';
import type { DrawingLoopVoice } from './voice-types';

const RATE_MIN = 0.7;

export const createDrawingLoopVoice = (ctx: AudioContext, bus: AudioNode): DrawingLoopVoice => {
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(bus);
  let src: AudioBufferSourceNode | null = null;
  let bp: BiquadFilterNode | null = null;
  let running = false;

  const ensureNodes = (at: number) => {
    if (src) return;
    src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    src.loop = true;
    bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1200;
    bp.Q.value = 1.2;
    src.connect(bp);
    bp.connect(out);
    src.playbackRate.value = RATE_MIN;
    src.start(at, Math.random());
    running = true;
  };

  return {
    start(at = ctx.currentTime) {
      ensureNodes(at);
    },
    setSpeed(speed: number) {
      if (!running) ensureNodes(ctx.currentTime);
      const share = Math.min(Math.max(speed, 0) / DRAWING_SPEED_FULL, 1);
      const volume = share * DRAWING_LOOP_LEVEL_MAX;
      const rate = RATE_MIN + RATE_MIN * share;
      const t = ctx.currentTime;
      followTarget(out.gain, volume, t);
      if (src) src.playbackRate.setTargetAtTime(rate, t, 0.04);
      if (bp) followTarget(bp.frequency, 600 + 2400 * share, t);
    },
    stop(fadeSeconds: number) {
      if (!src) return;
      const t = ctx.currentTime;
      rampLinear(out.gain, 0, fadeSeconds, t);
      const stopAt = src;
      const outNode = out;
      setTimeout(() => {
        try {
          stopAt.stop();
        } catch {
          /* noop */
        }
        outNode.disconnect();
      }, fadeSeconds * 1000 + 60);
      src = null;
      bp = null;
      running = false;
    },
  };
};