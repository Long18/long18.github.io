import type { BedVoice } from './voice-types';
import { type BedId, bedPeakGain } from './voice-levels';
import { followTarget, rampLinear } from './voice-ramp';

type BedStarter = (ctx: AudioContext, out: GainNode, nodes: AudioScheduledSourceNode[]) => void;

export const createBedVoice = (
  ctx: AudioContext,
  bus: AudioNode,
  id: BedId,
  build: BedStarter,
): BedVoice => {
  const out = ctx.createGain();
  out.gain.value = 0;
  out.connect(bus);
  const nodes: AudioScheduledSourceNode[] = [];
  let started = false;

  const start = (at = ctx.currentTime) => {
    if (started) return;
    started = true;
    build(ctx, out, nodes);
    nodes.forEach((n) => n.start(at));
  };

  const setLevel = (share: number, seconds: number | null) => {
    if (!started && share <= 0) return;
    if (!started) start();
    const value = bedPeakGain(id, share);
    const t = ctx.currentTime;
    if (seconds === null) followTarget(out.gain, value, t);
    else rampLinear(out.gain, value, seconds, t);
  };

  const stop = () => {
    nodes.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });
    out.disconnect();
    started = false;
    nodes.length = 0;
  };

  return { start, setLevel, stop };
};

export const connectLfo = (
  ctx: AudioContext,
  param: AudioParam,
  rate: number,
  depth: number,
  nodes: AudioScheduledSourceNode[],
) => {
  const osc = ctx.createOscillator();
  osc.frequency.value = rate;
  const depthGain = ctx.createGain();
  depthGain.gain.value = depth;
  osc.connect(depthGain);
  depthGain.connect(param);
  nodes.push(osc);
};